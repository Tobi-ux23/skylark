import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';

interface FirebaseAppletConfig {
  apiKey?: string;
  projectId?: string;
}

interface VerifiedUser {
  uid: string;
  email: string;
  idToken: string;
}

interface CartOrderItemInput {
  productId: string;
  quantity: number;
}

interface PendingRazorpayOrder {
  uid: string;
  amountPaise: number;
  totalInr: number;
  discountAmount: number;
  shippingFee: number;
  createdAt: number;
}

interface ServerCouponRule {
  discount: number;
  fixedUnitPrice?: number;
  freeShipping?: boolean;
}

const AUTHORITATIVE_COUPONS: Record<string, ServerCouponRule> = {
  ONLY2RS: { discount: 0, fixedUnitPrice: 2, freeShipping: true },
  AESTHETIC20: { discount: 0.20, freeShipping: false },
  SKYLARKWELCOME: { discount: 0.15, freeShipping: false },
  FREESHIP: { discount: 0, freeShipping: true },
};

const PRODUCT_ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;
const RAZORPAY_ID_PATTERN = /^[a-zA-Z0-9_]{6,64}$/;
const HEX_64_PATTERN = /^[a-fA-F0-9]{64}$/;

function loadFirebaseConfig(): FirebaseAppletConfig {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const raw = fs.readFileSync(configPath, 'utf8');
    return JSON.parse(raw) as FirebaseAppletConfig;
  } catch {
    return {};
  }
}

const firebaseConfig = loadFirebaseConfig();
const FIREBASE_WEB_API_KEY = process.env.FIREBASE_WEB_API_KEY || firebaseConfig.apiKey || '';
const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || firebaseConfig.projectId || '';

const pendingOrders = new Map<string, PendingRazorpayOrder>();

function pruneExpiredPendingOrders() {
  const cutoff = Date.now() - 2 * 60 * 60 * 1000;
  for (const [orderId, data] of pendingOrders.entries()) {
    if (data.createdAt < cutoff) {
      pendingOrders.delete(orderId);
    }
  }
}

async function verifyFirebaseUser(req: Request): Promise<VerifiedUser | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length > 4096 || !FIREBASE_WEB_API_KEY) {
    return null;
  }

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!resp.ok) {
      return null;
    }
    const data = (await resp.json()) as {
      users?: Array<{ localId?: string; email?: string }>;
    };
    const user = data.users?.[0];
    if (!user?.localId) {
      return null;
    }
    return {
      uid: user.localId,
      email: user.email || '',
      idToken,
    };
  } catch {
    return null;
  }
}

function parseFirestoreNumber(field: Record<string, unknown> | undefined): number | null {
  if (!field) return null;
  if (typeof field.doubleValue === 'number') return field.doubleValue;
  if (typeof field.integerValue === 'string') return Number(field.integerValue);
  if (typeof field.integerValue === 'number') return field.integerValue;
  return null;
}

async function fetchProductFromFirestore(
  productId: string,
  idToken: string
): Promise<{ price: number; stock: number; title: string } | null> {
  if (!FIREBASE_PROJECT_ID || !PRODUCT_ID_PATTERN.test(productId)) {
    return null;
  }

  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    FIREBASE_PROJECT_ID
  )}/databases/(default)/documents/products/${encodeURIComponent(productId)}`;

  const resp = await fetch(url, {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  if (!resp.ok) {
    return null;
  }

  const docData = (await resp.json()) as {
    fields?: Record<string, Record<string, unknown>>;
  };
  const fields = docData.fields;
  if (!fields) return null;

  const price = parseFirestoreNumber(fields.price);
  const stock = parseFirestoreNumber(fields.stock) ?? 0;
  const title = typeof fields.title?.stringValue === 'string' ? fields.title.stringValue : 'Product';

  if (price === null || !Number.isFinite(price) || price < 0) {
    return null;
  }

  return { price, stock, title };
}

function getRazorpayCredentials(): { keyId: string; keySecret: string } | null {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim().replace(/^["']|["']$/g, '');
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim().replace(/^["']|["']$/g, '');
  if (!keyId || !keySecret) {
    return null;
  }
  return { keyId, keySecret };
}

function getRazorpayMode(keyId: string | undefined): 'test' | 'live' | null {
  if (!keyId) return null;
  if (keyId.startsWith('rzp_test_')) return 'test';
  if (keyId.startsWith('rzp_live_')) return 'live';
  return null;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '512kb' }));

  app.get('/api/payments/razorpay/status', (_req: Request, res: Response) => {
    const creds = getRazorpayCredentials();
    res.json({
      configured: Boolean(creds),
      mode: creds ? getRazorpayMode(creds.keyId) : null,
    });
  });

  app.post('/api/payments/razorpay/create-order', async (req: Request, res: Response) => {
    const user = await verifyFirebaseUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required to initiate payment.' });
      return;
    }

    const creds = getRazorpayCredentials();
    if (!creds) {
      res.status(503).json({
        code: 'RAZORPAY_NOT_CONFIGURED',
        error:
          'Razorpay is not configured yet. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings -> Secrets.',
      });
      return;
    }

    const body = req.body as {
      items?: unknown;
      couponCode?: unknown;
    };

    if (!Array.isArray(body?.items) || body.items.length === 0 || body.items.length > 50) {
      res.status(400).json({ error: 'A valid non-empty items list is required.' });
      return;
    }

    const aggregatedQty = new Map<string, number>();
    for (const rawItem of body.items) {
      if (!rawItem || typeof rawItem !== 'object') {
        res.status(400).json({ error: 'Invalid item format.' });
        return;
      }
      const item = rawItem as Partial<CartOrderItemInput>;
      if (typeof item.productId !== 'string' || !PRODUCT_ID_PATTERN.test(item.productId)) {
        res.status(400).json({ error: 'Invalid product identifier.' });
        return;
      }
      if (
        typeof item.quantity !== 'number' ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 50
      ) {
        res.status(400).json({ error: 'Quantity must be an integer between 1 and 50.' });
        return;
      }
      const nextQty = (aggregatedQty.get(item.productId) || 0) + item.quantity;
      if (nextQty > 50) {
        res.status(400).json({ error: 'Maximum quantity per product exceeded.' });
        return;
      }
      aggregatedQty.set(item.productId, nextQty);
    }

    let couponRule: ServerCouponRule | null = null;
    let normalizedCoupon = '';
    if (body.couponCode !== undefined && body.couponCode !== null && body.couponCode !== '') {
      if (typeof body.couponCode !== 'string' || body.couponCode.length > 40) {
        res.status(400).json({ error: 'Invalid coupon code.' });
        return;
      }
      normalizedCoupon = body.couponCode.trim().toUpperCase();
      couponRule = AUTHORITATIVE_COUPONS[normalizedCoupon] || null;
      if (!couponRule) {
        res.status(400).json({ error: `Coupon "${normalizedCoupon}" is not valid for online checkout.` });
        return;
      }
    }

    let subtotal = 0;
    let fixedUnitDiscount = 0;

    try {
      const lookups = await Promise.all(
        Array.from(aggregatedQty.entries()).map(async ([productId, qty]) => {
          const product = await fetchProductFromFirestore(productId, user.idToken);
          return { productId, qty, product };
        })
      );

      for (const { product, qty } of lookups) {
        if (!product) {
          res.status(400).json({ error: 'One or more products could not be verified in the catalog.' });
          return;
        }
        if (product.stock < qty) {
          res.status(400).json({ error: `"${product.title}" has insufficient stock.` });
          return;
        }
        subtotal += product.price * qty;
        if (couponRule?.fixedUnitPrice !== undefined) {
          fixedUnitDiscount += Math.max(0, product.price - couponRule.fixedUnitPrice) * qty;
        }
      }
    } catch {
      res.status(502).json({ error: 'Could not verify catalog pricing right now.' });
      return;
    }

    const discountAmount =
      couponRule?.fixedUnitPrice !== undefined
        ? fixedUnitDiscount
        : couponRule
          ? subtotal * couponRule.discount
          : 0;
    const shippingFee = subtotal === 0 || couponRule?.freeShipping ? 0 : 50;
    const totalInr = Math.max(1, Number((subtotal - discountAmount + shippingFee).toFixed(2)));
    const amountPaise = Math.round(totalInr * 100);

    try {
      const authToken = Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString('base64');
      const receipt = `sky_${Date.now()}_${user.uid.slice(0, 8)}`;

      const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt,
          notes: {
            uid: user.uid,
            couponCode: normalizedCoupon,
          },
        }),
      });

      const rzpBody = (await rzpResponse.json()) as {
        id?: string;
        amount?: number;
        currency?: string;
        error?: { description?: string };
      };

      if (!rzpResponse.ok || !rzpBody.id) {
        res.status(502).json({
          error: rzpBody.error?.description || 'Failed to create Razorpay order. Check your Razorpay keys.',
        });
        return;
      }

      pruneExpiredPendingOrders();
      pendingOrders.set(rzpBody.id, {
        uid: user.uid,
        amountPaise,
        totalInr,
        discountAmount: Number(discountAmount.toFixed(2)),
        shippingFee,
        createdAt: Date.now(),
      });

      res.json({
        orderId: rzpBody.id,
        amount: rzpBody.amount || amountPaise,
        currency: rzpBody.currency || 'INR',
        keyId: creds.keyId,
        totalInr,
        discountAmount: Number(discountAmount.toFixed(2)),
        shippingFee,
      });
    } catch {
      res.status(502).json({ error: 'Unable to reach Razorpay servers.' });
    }
  });

  app.post('/api/payments/razorpay/verify', async (req: Request, res: Response) => {
    const user = await verifyFirebaseUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required to verify payment.' });
      return;
    }

    const creds = getRazorpayCredentials();
    if (!creds) {
      res.status(503).json({
        code: 'RAZORPAY_NOT_CONFIGURED',
        error: 'Razorpay is not configured on the server.',
      });
      return;
    }

    const body = req.body as {
      razorpay_order_id?: unknown;
      razorpay_payment_id?: unknown;
      razorpay_signature?: unknown;
    };

    const razorpayOrderId = typeof body?.razorpay_order_id === 'string' ? body.razorpay_order_id.trim() : '';
    const razorpayPaymentId = typeof body?.razorpay_payment_id === 'string' ? body.razorpay_payment_id.trim() : '';
    const razorpaySignature = typeof body?.razorpay_signature === 'string' ? body.razorpay_signature.trim() : '';

    if (
      !RAZORPAY_ID_PATTERN.test(razorpayOrderId) ||
      !RAZORPAY_ID_PATTERN.test(razorpayPaymentId) ||
      !HEX_64_PATTERN.test(razorpaySignature)
    ) {
      res.status(400).json({ error: 'Invalid Razorpay verification payload.' });
      return;
    }

    const pending = pendingOrders.get(razorpayOrderId);
    if (!pending || pending.uid !== user.uid) {
      res.status(403).json({ error: 'Order reference not found or does not belong to your account.' });
      return;
    }

    const expectedSignature = crypto
      .createHmac('sha256', creds.keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    const sigMatches = crypto.timingSafeEqual(
      Buffer.from(expectedSignature, 'hex'),
      Buffer.from(razorpaySignature, 'hex')
    );

    if (!sigMatches) {
      res.status(400).json({ error: 'Payment signature verification failed.' });
      return;
    }

    try {
      const authToken = Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString('base64');
      const paymentCheck = await fetch(
        `https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpayPaymentId)}`,
        {
          headers: {
            Authorization: `Basic ${authToken}`,
          },
        }
      );

      if (!paymentCheck.ok) {
        res.status(502).json({ error: 'Could not confirm payment status with Razorpay.' });
        return;
      }

      const paymentInfo = (await paymentCheck.json()) as {
        id?: string;
        order_id?: string;
        amount?: number;
        status?: string;
      };

      if (
        paymentInfo.order_id !== razorpayOrderId ||
        paymentInfo.amount !== pending.amountPaise ||
        (paymentInfo.status !== 'captured' && paymentInfo.status !== 'authorized')
      ) {
        res.status(400).json({ error: 'Payment details did not match the expected order.' });
        return;
      }
    } catch {
      res.status(502).json({ error: 'Failed to confirm payment with Razorpay.' });
      return;
    }

    pendingOrders.delete(razorpayOrderId);

    res.json({
      verified: true,
      razorpayOrderId,
      razorpayPaymentId,
      amountPaise: pending.amountPaise,
      totalInr: pending.totalInr,
      discountAmount: pending.discountAmount,
      shippingFee: pending.shippingFee,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
