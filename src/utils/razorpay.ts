import { auth } from '../firebase';
import type { CartItem } from '../types';

export interface RazorpaySuccessPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface VerifiedRazorpayResult {
  verified: boolean;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  amountPaise: number;
  totalInr: number;
  discountAmount: number;
  shippingFee: number;
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
    method?: 'upi' | 'card' | 'netbanking' | 'wallet' | 'emi';
    vpa?: string;
  };
  config?: {
    display?: {
      blocks?: Record<
        string,
        {
          name: string;
          instruments: Array<{
            method: string;
            flows?: string[];
          }>;
        }
      >;
      hide?: Array<{ method: string }>;
      sequence?: string[];
      preferences?: {
        show_default_blocks?: boolean;
      };
    };
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
  handler: (response: RazorpaySuccessPayload) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance;
  }
}

let scriptLoadPromise: Promise<boolean> | null = null;

export function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (scriptLoadPromise) return scriptLoadPromise;

  scriptLoadPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      scriptLoadPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return scriptLoadPromise;
}

export interface RazorpayStatus {
  configured: boolean;
  mode: 'test' | 'live' | null;
}

export async function fetchRazorpayStatus(): Promise<RazorpayStatus> {
  try {
    const resp = await fetch('/api/payments/razorpay/status');
    if (!resp.ok) return { configured: false, mode: null };
    const data = (await resp.json()) as { configured?: boolean; mode?: 'test' | 'live' | null };
    return {
      configured: Boolean(data.configured),
      mode: data.mode === 'test' || data.mode === 'live' ? data.mode : null,
    };
  } catch {
    return { configured: false, mode: null };
  }
}

export const UPI_ID_REGEX = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}$/;

export function isValidUpiId(upiId: string): boolean {
  return UPI_ID_REGEX.test(upiId.trim());
}

export async function initiateRazorpayCheckout(params: {
  cart: CartItem[];
  couponCode?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerUpiId?: string;
}): Promise<VerifiedRazorpayResult> {
  const trimmedUpi = params.customerUpiId?.trim() || '';
  if (trimmedUpi && !isValidUpiId(trimmedUpi)) {
    throw new Error('Please enter a valid UPI ID (e.g., name@okaxis or phone@ybl).');
  }

  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in again before paying with Razorpay.');
  }

  const idToken = await currentUser.getIdToken();

  const scriptLoaded = await loadRazorpayCheckoutScript();
  if (!scriptLoaded || !window.Razorpay) {
    throw new Error('Unable to load Razorpay Checkout. Please check your internet connection.');
  }

  const itemsPayload = params.cart.map((item) => ({
    productId: item.product.id,
    quantity: item.quantity,
  }));

  const createResp = await fetch('/api/payments/razorpay/create-order', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      items: itemsPayload,
      couponCode: params.couponCode || undefined,
    }),
  });

  const createData = (await createResp.json()) as {
    orderId?: string;
    amount?: number;
    currency?: string;
    keyId?: string;
    error?: string;
  };

  if (!createResp.ok || !createData.orderId || !createData.keyId || !createData.amount) {
    throw new Error(createData.error || 'Could not start Razorpay checkout.');
  }

  const normalizedPhone = params.customerPhone.replace(/[^\d+]/g, '');

  return new Promise<VerifiedRazorpayResult>((resolve, reject) => {
    const RazorpayConstructor = window.Razorpay;
    if (!RazorpayConstructor) {
      reject(new Error('Razorpay Checkout SDK is unavailable.'));
      return;
    }

    let settled = false;

    const rzp = new RazorpayConstructor({
      key: createData.keyId!,
      amount: createData.amount!,
      currency: createData.currency || 'INR',
      name: 'Skylark Store',
      description: `Order Payment (${params.cart.reduce((sum, i) => sum + i.quantity, 0)} item${
        params.cart.reduce((sum, i) => sum + i.quantity, 0) === 1 ? '' : 's'
      })`,
      order_id: createData.orderId!,
      prefill: {
        name: params.customerName,
        email: params.customerEmail,
        contact: normalizedPhone,
      },
      config: {
        display: {
          hide: [
            { method: 'emi' },
            { method: 'cardless_emi' },
            { method: 'wallet' },
            { method: 'paylater' },
            { method: 'app' },
          ],
          preferences: {
            show_default_blocks: true,
          },
        },
      },
      theme: {
        color: '#4f46e5',
      },
      handler: async (response: RazorpaySuccessPayload) => {
        try {
          const freshToken = await currentUser.getIdToken();
          const verifyResp = await fetch('/api/payments/razorpay/verify', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${freshToken}`,
            },
            body: JSON.stringify(response),
          });
          const verifyData = (await verifyResp.json()) as Partial<VerifiedRazorpayResult> & {
            error?: string;
          };
          if (!verifyResp.ok || !verifyData.verified) {
            if (!settled) {
              settled = true;
              reject(new Error(verifyData.error || 'Payment verification failed.'));
            }
            return;
          }
          if (!settled) {
            settled = true;
            resolve(verifyData as VerifiedRazorpayResult);
          }
        } catch (err) {
          if (!settled) {
            settled = true;
            reject(err instanceof Error ? err : new Error('Failed to verify payment.'));
          }
        }
      },
      modal: {
        ondismiss: () => {
          if (!settled) {
            settled = true;
            reject(new Error('Payment window was closed before completion.'));
          }
        },
      },
    });

    rzp.on('payment.failed', (resp) => {
      if (!settled) {
        settled = true;
        reject(new Error(resp.error?.description || 'Razorpay payment failed.'));
      }
    });

    rzp.open();
  });
}
