import { Product, Order } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-8',
    title: "Aesthetic Tulip Bouquet",
    description: "Hand-arranged, fresh Dutch baby pink tulips bundled in luxurious, rustic, waterproof kraft paper with a decorative satin ribbon. Perfect for birthdays, romantic gestures, or room decor.",
    price: 3799.00,
    category: 'Bouquets',
    stock: 10,
    mediaUrls: [
      'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=600&auto=format&fit=crop&q=80'
    ],
    variants: {
      sizes: ['Standard (10 stems)', 'Deluxe (20 stems)'],
      colors: ['Blush Pink', 'Pure White', 'Sunset Yellow'],
      hasPersonalizedNote: true
    },
    rating: 4.9,
    reviewsCount: 54,
    sellerId: 'seller-abc',
    createdAt: '2026-07-08T15:20:00Z'
  },
  {
    id: 'prod-2',
    title: "Chanel Chance Eau Tendre",
    description: "An elegant, delicately sweet floral-fruity scent. Features a beautiful harmony of grapefruit, quince, jasmine, and white musk notes, captured in a round aesthetic bottle.",
    price: 7599.00,
    originalPrice: 9999.00,
    category: 'Gifts',
    stock: 25,
    mediaUrls: [
      'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600&auto=format&fit=crop&q=80'
    ],
    variants: {
      sizes: ['50ml', '100ml'],
      colors: ['Classic Rose']
    },
    rating: 4.7,
    reviewsCount: 86,
    sellerId: 'seller-abc',
    createdAt: '2026-07-02T12:00:00Z'
  },
  {
    id: 'prod-3',
    title: "Minimalist Shoulder Bag",
    description: "An aesthetic olive green hand-stitched vegan leather shoulder bag. Sleek geometric frame, soft textile lining, and an adjustable strap designed for clean everyday styling.",
    price: 3399.00,
    originalPrice: 4199.00,
    category: 'Clothing',
    stock: 8,
    mediaUrls: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&auto=format&fit=crop&q=80'
    ],
    variants: {
      sizes: ['Standard'],
      colors: ['Olive Green', 'Saddle Brown', 'Noir Black']
    },
    rating: 4.9,
    reviewsCount: 98,
    sellerId: 'seller-xyz',
    createdAt: '2026-07-03T14:30:00Z'
  },
  {
    id: 'prod-11',
    title: "Aesthetic Crimson Rose Bouquet",
    description: "Premium selection of red roses combined with premium eucalyptus stems, beautifully wrapped in Parisian style black wax paper. Offers high-contrast warmth and floral majesty.",
    price: 1899.00,
    originalPrice: 2499.00,
    category: 'Bouquets',
    stock: 18,
    mediaUrls: [
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&auto=format&fit=crop&q=80'
    ],
    variants: {
      sizes: ['Premium (12 stems)', 'Royal (24 stems)'],
      colors: ['Crimson Red', 'Velvet Rose'],
      hasPersonalizedNote: true
    },
    rating: 4.8,
    reviewsCount: 45,
    sellerId: 'seller-abc',
    createdAt: '2026-07-09T11:00:00Z'
  },
  {
    id: 'prod-5',
    title: "Oversized Cotton Shirt",
    description: "Cozy, highly breathable 100% natural organic linen-cotton shirt. Dropped shoulders and a relaxed aesthetic silhouette. Perfect for a warm afternoon outing.",
    price: 2499.00,
    originalPrice: 2999.00,
    category: 'Clothing',
    stock: 30,
    mediaUrls: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&auto=format&fit=crop&q=80'
    ],
    variants: {
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Oatmeal Beige', 'Ivory White', 'Sage Green']
    },
    rating: 4.6,
    reviewsCount: 42,
    sellerId: 'seller-xyz',
    createdAt: '2026-07-05T16:45:00Z'
  },
  {
    id: 'prod-9',
    title: "Varanasi Silk Banarasi Saree",
    description: "Traditional Varanasi handcrafted pure silk Banarasi Saree featuring fine zari brocade work and an artistic matching border. Perfectly represents Indian boutique heritage.",
    price: 14999.00,
    originalPrice: 19999.00,
    category: 'Clothing',
    stock: 6,
    mediaUrls: [
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&auto=format&fit=crop&q=80'
    ],
    variants: {
      sizes: ['Free Size (with unstitched blouse)'],
      colors: ['Royal Crimson Gold', 'Peacock Blue', 'Emerald Green']
    },
    rating: 4.9,
    reviewsCount: 32,
    sellerId: 'seller-abc',
    createdAt: '2026-07-09T15:00:00Z'
  },
  {
    id: 'prod-4',
    title: "Gentle Monster Lilit 01",
    description: "Premium oversize aesthetic sunglasses with flat black lenses, detailed temple tips, and 99.9% UV protection. Exudes high-fashion, clean, structural vibes.",
    price: 16999.00,
    category: 'Aesthetic',
    stock: 15,
    mediaUrls: [
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80'
    ],
    variants: {
      sizes: ['Standard Fit'],
      colors: ['Midnight Black', 'Tortoise Brown']
    },
    rating: 4.9,
    reviewsCount: 170,
    sellerId: 'seller-abc',
    createdAt: '2026-07-04T09:15:00Z'
  },
  {
    id: 'prod-12',
    title: "Brass Handcrafted Masala Box",
    description: "A traditional luxury spice box carved with elegant ethnic motifs. Features 7 separate bowls and a glass pane lid, bringing vintage boutique art to kitchen storage.",
    price: 3199.00,
    originalPrice: 3999.00,
    category: 'Aesthetic',
    stock: 14,
    mediaUrls: [
      'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1506368249639-73a05d6f6488?w=600&auto=format&fit=crop&q=80'
    ],
    variants: {
      sizes: ['Medium (8 inches)', 'Large (10 inches)'],
      colors: ['Antique Brass']
    },
    rating: 4.7,
    reviewsCount: 29,
    sellerId: 'seller-xyz',
    createdAt: '2026-07-10T09:00:00Z'
  },
  {
    id: 'prod-1',
    title: "Air Max 270 React",
    description: "Combining lightweight comfort with modern artistic aesthetic. Features clean lines, Max Air 270 cushioning, and high-contrast pastel accents.",
    price: 10999.00,
    originalPrice: 14299.00,
    category: 'Clothing',
    stock: 12,
    mediaUrls: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=600&auto=format&fit=crop&q=80'
    ],
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-running-shoes-in-slow-motion-42280-large.mp4',
    variants: {
      sizes: ['US 6', 'US 7', 'US 8', 'US 9'],
      colors: ['Cream Pastel', 'Sunset Rose', 'Classic White']
    },
    rating: 4.8,
    reviewsCount: 124,
    sellerId: 'seller-abc',
    createdAt: '2026-07-01T10:00:00Z'
  },
  {
    id: 'prod-10',
    title: "Premium Kashmiri Saffron Pack",
    description: "Agrade, 100% natural pure organic saffron directly harvested from Pampore. Comes in a gorgeous royal gift box with an antique brass pinch bowl.",
    price: 2499.00,
    originalPrice: 2999.00,
    category: 'Gifts',
    stock: 40,
    mediaUrls: [
      'https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80'
    ],
    variants: {
      sizes: ['5 Grams', '10 Grams'],
      colors: ['Premium Saffron Red']
    },
    rating: 4.8,
    reviewsCount: 62,
    sellerId: 'seller-abc',
    createdAt: '2026-07-09T18:00:00Z'
  },
  {
    id: 'prod-13',
    title: "Handwoven Jute Tote Bag",
    description: "Environment friendly, durable, natural handcrafted jute tote bag. Features an inside organic cotton lining and a chic high-contrast leather handle for aesthetic outings.",
    price: 1299.00,
    category: 'Gifts',
    stock: 22,
    mediaUrls: [
      'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600&auto=format&fit=crop&q=80'
    ],
    variants: {
      sizes: ['Standard'],
      colors: ['Raw Natural Jute', 'Charcoal Stripe']
    },
    rating: 4.6,
    reviewsCount: 19,
    sellerId: 'seller-xyz',
    createdAt: '2026-07-10T12:00:00Z'
  },
  {
    id: 'prod-6',
    title: "The Ordinary Niacinamide 10%",
    description: "A high-strength vitamin and mineral blemish formula with 10% pure niacinamide and 1% zinc PCA. Perfect for refining skin texture and adding a healthy morning glow.",
    price: 599.00,
    originalPrice: 799.00,
    category: 'Aesthetic',
    stock: 50,
    mediaUrls: [
      'https://images.unsplash.com/photo-1608248597481-496100c80836?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1626015713026-d837d172406f?w=600&auto=format&fit=crop&q=80'
    ],
    variants: {
      sizes: ['30ml', '60ml'],
      colors: ['Original Glass']
    },
    rating: 4.7,
    reviewsCount: 215,
    sellerId: 'seller-abc',
    createdAt: '2026-07-06T11:20:00Z'
  },
  {
    id: 'prod-7',
    title: "Fossil Gen 6 Smartwatch",
    description: "Highly aesthetic modern smartwatch combining vintage watch design with latest wear OS speed. Features a gorgeous high-contrast custom dial and sandblasted dark finish.",
    price: 17999.00,
    originalPrice: 25999.00,
    category: 'Aesthetic',
    stock: 5,
    mediaUrls: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=600&auto=format&fit=crop&q=80'
    ],
    variants: {
      sizes: ['42mm', '44mm'],
      colors: ['Silicone Smoke', 'Classic Brown Leather']
    },
    rating: 4.5,
    reviewsCount: 78,
    sellerId: 'seller-xyz',
    createdAt: '2026-07-07T08:00:00Z'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'order-101',
    customerId: 'cust-1',
    customerName: 'Alina Putri',
    customerEmail: 'alina.putri@aesthetic.com',
    productList: [
      {
        productId: 'prod-1',
        title: 'Air Max 270 React',
        quantity: 1,
        price: 10999.00,
        selectedSize: 'US 7',
        selectedColor: 'Cream Pastel',
        mediaUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&auto=format&fit=crop&q=80'
      },
      {
        productId: 'prod-2',
        title: 'Chanel Chance Eau Tendre',
        quantity: 1,
        price: 7599.00,
        selectedSize: '100ml',
        selectedColor: 'Classic Rose',
        mediaUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=200&auto=format&fit=crop&q=80'
      },
      {
        productId: 'prod-3',
        title: 'Minimalist Shoulder Bag',
        quantity: 1,
        price: 3399.00,
        selectedSize: 'Standard',
        selectedColor: 'Olive Green',
        mediaUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=200&auto=format&fit=crop&q=80'
      }
    ],
    totalAmount: 21997.00,
    paymentMethod: 'UPI Transfer',
    paymentStatus: 'Paid',
    orderStatus: 'Processing',
    shippingDetails: {
      name: 'Alina Putri',
      address: 'Jl. Senopati No. 45, Kebayoran Baru',
      city: 'Jakarta Selatan',
      zipCode: '12190',
      phone: '+62 812-3456-7890'
    },
    timestamp: '2026-07-09T18:45:00Z'
  },
  {
    id: 'order-102',
    customerId: 'cust-2',
    customerName: 'Marcus Aurelius',
    customerEmail: 'marcus@meditations.com',
    productList: [
      {
        productId: 'prod-4',
        title: 'Gentle Monster Lilit 01',
        quantity: 1,
        price: 16999.00,
        selectedSize: 'Standard Fit',
        selectedColor: 'Midnight Black',
        mediaUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=200&auto=format&fit=crop&q=80'
      }
    ],
    totalAmount: 16999.00,
    paymentMethod: 'Cash on Delivery (COD)',
    paymentStatus: 'COD (Pending)',
    orderStatus: 'Shipped',
    shippingDetails: {
      name: 'Marcus Aurelius',
      address: 'Imperial Palace, Forum Hill',
      city: 'Rome',
      zipCode: '00186',
      phone: '+39 06-123456'
    },
    timestamp: '2026-07-09T09:20:00Z'
  }
];

export const FIRESTORE_RULES = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }

    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }

    function getUserData() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data;
    }

    function isSeller() {
      return isAuthenticated() && 
        (getUserData().role == 'seller' || request.auth.token.role == 'seller');
    }

    // --- USERS COLLECTION ---
    match /users/{userId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated() && request.auth.uid == userId;
      allow update: if isOwner(userId) && (!request.resource.data.diff(resource.data).affectedKeys().hasAny(['role']));
      allow delete: if false; // Users cannot be deleted easily
    }

    // --- PRODUCTS COLLECTION ---
    match /products/{productId} {
      // Anyone can discover products (both guest and authorized users)
      allow read: if true;
      
      // Only authenticated sellers can create, update, or delete products
      allow create: if isSeller() && request.resource.data.sellerId == request.auth.uid;
      allow update: if isSeller() && resource.data.sellerId == request.auth.uid;
      allow delete: if isSeller() && resource.data.sellerId == request.auth.uid;
    }

    // --- ORDERS COLLECTION ---
    match /orders/{orderId} {
      // Customers can only read and create their own orders
      // Sellers can read and update all orders from their products
      allow read: if isAuthenticated() && (
        resource.data.customerId == request.auth.uid || isSeller()
      );
      
      allow create: if isAuthenticated() && request.resource.data.customerId == request.auth.uid;
      
      // Only sellers can change orderStatus (Shipped, etc.)
      allow update: if isAuthenticated() && (
        isSeller() || (isOwner(resource.data.customerId) && request.resource.data.orderStatus == resource.data.orderStatus)
      );
      
      allow delete: if false; // Auditable orders must never be deleted
    }
  }
}`;

// Beautiful syntax-highlightable Flutter files!
export const getFlutterFiles = (config: {
  appName: string;
  primaryColor: string;
  fontFamily: string;
  stateManagement: 'Provider' | 'Riverpod';
}) => {
  const isRiverpod = config.stateManagement === 'Riverpod';
  const primaryHex = config.primaryColor.replace('#', '0xFF');

  return [
    {
      name: 'main.dart',
      path: 'lib/main.dart',
      language: 'dart',
      description: 'Initializes Firebase Authentication, Firestore, and runs the application with custom aesthetic themes.',
      content: `import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:google_fonts/google_fonts.dart';
${isRiverpod ? "import 'package:flutter_riverpod/flutter_riverpod.dart';" : "import 'package:provider/provider.dart';\nimport 'lib/providers/cart_provider.dart';"}
import 'screens/auth_gate.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(
    options: const FirebaseOptions(
      apiKey: "AIzaSyYOUR-API-KEY-HERE",
      authDomain: "novashop-aesthetic.firebaseapp.com",
      projectId: "novashop-aesthetic",
      storageBucket: "novashop-aesthetic.appspot.com",
      messagingSenderId: "1234567890",
      appId: "1:1234:web:abcd",
    ),
  );

  runApp(
    ${isRiverpod ? 'const ProviderScope(child: MyApp())' : 'MultiProvider(\n      providers: [\n        ChangeNotifierProvider(create: (_) => CartProvider()),\n      ],\n      child: const MyApp(),\n    )'},
  );
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: '${config.appName}',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        scaffoldBackgroundColor: const Color(0xFFFAF9F6), // Soft off-white
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(${primaryHex}),
          primary: const Color(${primaryHex}),
          surface: Colors.white,
          background: const Color(0xFFFAF9F6),
        ),
        textTheme: GoogleFonts.${config.fontFamily.toLowerCase().replace(' ', '')}TextTheme(
          Theme.of(context).textTheme,
        ).copyWith(
          displayLarge: GoogleFonts.${config.fontFamily.toLowerCase().replace(' ', '')}(
            fontWeight: FontWeight.bold,
            letterSpacing: -1.0,
          ),
          titleLarge: GoogleFonts.${config.fontFamily.toLowerCase().replace(' ', '')}(
            fontWeight: FontWeight.w600,
            letterSpacing: -0.5,
          ),
        ),
        cardTheme: CardTheme(
          color: Colors.white,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
            side: BorderSide(color: Colors.grey.shade100, width: 1),
          ),
        ),
      ),
      home: const AuthGate(),
    );
  }
}`
    },
    {
      name: 'cart_provider.dart',
      path: isRiverpod ? 'lib/providers/cart_provider.dart' : 'lib/providers/cart_provider.dart',
      language: 'dart',
      description: `State manager handling cart operations. Synchronizes changes in real-time with Cloud Firestore under '/users/{uid}/cart'.`,
      content: isRiverpod ? `import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../models/cart_item_model.dart';
import '../models/product_model.dart';

class CartState {
  final List<CartItem> items;
  final bool isLoading;

  CartState({required this.items, this.isLoading = false});

  CartState copyWith({List<CartItem>? items, bool? isLoading}) {
    return CartState(
      items: items ?? this.items,
      isLoading: isLoading ?? this.isLoading,
    );
  }

  double get subtotal => items.fold(0, (sum, item) => sum + (item.product.price * item.quantity));
  double get discount => subtotal > 100 ? subtotal * 0.1 : 0.0;
  double get total => subtotal - discount;
}

class CartNotifier extends StateNotifier<CartState> {
  final _firestore = FirebaseFirestore.instance;
  final _auth = FirebaseAuth.instance;

  CartNotifier() : super(CartState(items: [])) {
    _loadCartFromFirestore();
  }

  Future<void> _loadCartFromFirestore() async {
    final user = _auth.currentUser;
    if (user == null) return;

    state = state.copyWith(isLoading: true);
    
    _firestore.collection('users').doc(user.uid).collection('cart').snapshots().listen((snapshot) {
      final cartItems = snapshot.docs.map((doc) => CartItem.fromFirestore(doc)).toList();
      state = CartState(items: cartItems, isLoading: false);
    });
  }

  Future<void> addToCart(Product product, int quantity, {String? size, String? color, String? giftNote}) async {
    final user = _auth.currentUser;
    if (user == null) return;

    final cartItemId = "\${product.id}_\${size ?? 'none'}_\${color ?? 'none'}";
    final cartRef = _firestore.collection('users').doc(user.uid).collection('cart').doc(cartItemId);

    final doc = await cartRef.get();
    if (doc.exists) {
      await cartRef.update({'quantity': FieldValue.increment(quantity)});
    } else {
      await cartRef.set({
        'id': cartItemId,
        'productId': product.id,
        'productTitle': product.title,
        'price': product.price,
        'quantity': quantity,
        'selectedSize': size,
        'selectedColor': color,
        'giftNote': giftNote,
        'imageUrl': product.mediaUrls.isNotEmpty ? product.mediaUrls.first : '',
      });
    }
  }

  Future<void> removeFromCart(String itemId) async {
    final user = _auth.currentUser;
    if (user == null) return;

    await _firestore.collection('users').doc(user.uid).collection('cart').doc(itemId).delete();
  }

  Future<void> clearCart() async {
    final user = _auth.currentUser;
    if (user == null) return;

    final batch = _firestore.batch();
    final snapshot = await _firestore.collection('users').doc(user.uid).collection('cart').get();
    for (var doc in snapshot.docs) {
      batch.delete(doc.reference);
    }
    await batch.commit();
  }
}

final cartProvider = StateNotifierProvider<CartNotifier, CartState>((ref) => CartNotifier());` : `import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../models/cart_item_model.dart';
import '../models/product_model.dart';

class CartProvider with ChangeNotifier {
  final _firestore = FirebaseFirestore.instance;
  final _auth = FirebaseAuth.instance;
  List<CartItem> _items = [];
  bool _isLoading = false;

  List<CartItem> get items => _items;
  bool get isLoading => _isLoading;

  CartProvider() {
    _loadCartFromFirestore();
  }

  double get subtotal => _items.fold(0, (sum, item) => sum + (item.product.price * item.quantity));
  double get discount => subtotal > 100 ? subtotal * 0.1 : 0.0;
  double get shippingFee => subtotal > 50 ? 0.0 : 5.0;
  double get total => subtotal - discount + shippingFee;

  void _loadCartFromFirestore() {
    final user = _auth.currentUser;
    if (user == null) return;

    _isLoading = true;
    notifyListeners();

    _firestore.collection('users').doc(user.uid).collection('cart').snapshots().listen((snapshot) {
      _items = snapshot.docs.map((doc) => CartItem.fromFirestore(doc)).toList();
      _isLoading = false;
      notifyListeners();
    });
  }

  Future<void> addToCart(Product product, int quantity, {String? size, String? color, String? giftNote}) async {
    final user = _auth.currentUser;
    if (user == null) return;

    final cartItemId = "\${product.id}_\${size ?? 'none'}_\${color ?? 'none'}";
    final docRef = _firestore.collection('users').doc(user.uid).collection('cart').doc(cartItemId);

    final doc = await docRef.get();
    if (doc.exists) {
      await docRef.update({'quantity': FieldValue.increment(quantity)});
    } else {
      await docRef.set({
        'id': cartItemId,
        'productId': product.id,
        'productTitle': product.title,
        'price': product.price,
        'quantity': quantity,
        'selectedSize': size,
        'selectedColor': color,
        'giftNote': giftNote,
        'imageUrl': product.mediaUrls.isNotEmpty ? product.mediaUrls.first : '',
      });
    }
  }

  Future<void> removeFromCart(String itemId) async {
    final user = _auth.currentUser;
    if (user == null) return;

    await _firestore.collection('users').doc(user.uid).collection('cart').doc(itemId).delete();
  }

  Future<void> updateQuantity(String itemId, int newQty) async {
    final user = _auth.currentUser;
    if (user == null || newQty <= 0) return;

    await _firestore.collection('users').doc(user.uid).collection('cart').doc(itemId).update({'quantity': newQty});
  }
}`
    },
    {
      name: 'product_upload_screen.dart',
      path: 'lib/screens/seller/product_upload_screen.dart',
      language: 'dart',
      description: 'Form on the seller-side to add listings. Demonstrates multi-image selection, progressive Firebase Cloud Storage uploading, and validation.',
      content: `import 'dart:io';
import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_storage/firebase_storage.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:image_picker/image_picker.dart';

class ProductUploadScreen extends StatefulWidget {
  const ProductUploadScreen({super.key});

  @override
  State<ProductUploadScreen> createState() => _ProductUploadScreenState();
}

class _ProductUploadScreenState extends State<ProductUploadScreen> {
  final _formKey = GlobalKey<FormState>();
  final _titleController = TextEditingController();
  final _descController = TextEditingController();
  final _priceController = TextEditingController();
  final _stockController = TextEditingController();

  String _selectedCategory = 'Clothing';
  final List<String> _categories = ['Clothing', 'Gifts', 'Bouquets', 'Aesthetic'];
  
  final List<File> _selectedFiles = [];
  final List<String> _uploadedUrls = [];
  bool _isUploading = false;
  double _uploadProgress = 0.0;

  // Custom spec tags
  final List<String> _availableSizes = [];
  final List<String> _availableColors = [];
  final _sizeController = TextEditingController();
  final _colorController = TextEditingController();
  bool _hasPersonalizedNote = false;

  final ImagePicker _picker = ImagePicker();

  Future<void> _pickImage() async {
    final XFile? image = await _picker.pickImage(source: ImageSource.gallery, imageQuality: 85);
    if (image != null) {
      setState(() {
        _selectedFiles.add(File(image.path));
      });
    }
  }

  Future<void> _submitProduct() async {
    if (!_formKey.currentState!.validate()) return;
    if (_selectedFiles.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select at least one visual asset.')),
      );
      return;
    }

    setState(() {
      _isUploading = true;
      _uploadProgress = 0.0;
    });

    try {
      final user = FirebaseAuth.instance.currentUser;
      if (user == null) throw Exception("Sellers must be authenticated.");

      _uploadedUrls.clear();
      for (int i = 0; i < _selectedFiles.length; i++) {
        final file = _selectedFiles[i];
        final filename = 'products/\${DateTime.now().millisecondsSinceEpoch}_$i.jpg';
        final storageRef = FirebaseStorage.instance.ref().child(filename);

        final uploadTask = storageRef.putFile(file);
        
        uploadTask.snapshotEvents.listen((TaskSnapshot snapshot) {
          double progress = (snapshot.bytesTransferred / snapshot.totalBytes);
          setState(() {
            _uploadProgress = (i + progress) / _selectedFiles.length;
          });
        });

        final snapshot = await uploadTask;
        final downloadUrl = await snapshot.ref.getDownloadURL();
        _uploadedUrls.add(downloadUrl);
      }

      // Save metadata to Cloud Firestore
      await FirebaseFirestore.instance.collection('products').add({
        'sellerId': user.uid,
        'title': _titleController.text.trim(),
        'description': _descController.text.trim(),
        'price': double.parse(_priceController.text),
        'category': _selectedCategory,
        'stock': int.parse(_stockController.text),
        'mediaUrls': _uploadedUrls,
        'variants': {
          'sizes': _availableSizes,
          'colors': _availableColors,
          'hasPersonalizedNote': _hasPersonalizedNote,
        },
        'createdAt': FieldValue.serverTimestamp(),
      });

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Aesthetic Listing Created Successfully!')),
      );
      _resetForm();
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Submission failed: \${e.toString()}')),
      );
    } finally {
      setState(() => _isUploading = false);
    }
  }

  void _resetForm() {
    _titleController.clear();
    _descController.clear();
    _priceController.clear();
    _stockController.clear();
    setState(() {
      _selectedFiles.clear();
      _uploadedUrls.clear();
      _availableSizes.clear();
      _availableColors.clear();
      _hasPersonalizedNote = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('New Aesthetic Listing', style: TextStyle(fontWeight: FontWeight.w600)),
        centerTitle: true,
      ),
      body: _isUploading
          ? Center(
              child: Padding(
                padding: const EdgeInsets.all(24.0),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const CircularProgressIndicator(),
                    const SizedBox(height: 16),
                    Text(
                      'Uploading High-Res Assets (\${(_uploadProgress * 100).toInt()}%)...',
                      style: const TextStyle(fontWeight: FontWeight.w500),
                    ),
                    const SizedBox(height: 8),
                    LinearProgressIndicator(value: _uploadProgress),
                  ],
                ),
              ),
            )
          : SingleChildScrollView(
              padding: const EdgeInsets.all(20.0),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Product Assets', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 12),
                    SizedBox(
                      height: 120,
                      child: ListView.builder(
                        scrollDirection: Axis.horizontal,
                        itemCount: _selectedFiles.length + 1,
                        itemBuilder: (context, index) {
                          if (index == _selectedFiles.length) {
                            return GestureDetector(
                              onTap: _pickImage,
                              child: Container(
                                width: 120,
                                margin: const EdgeInsets.only(right: 12),
                                decoration: BoxDecoration(
                                  border: Border.all(color: Colors.grey.shade300, style: BorderStyle.dashed),
                                  borderRadius: BorderRadius.circular(16),
                                ),
                                child: const Icon(Icons.add_photo_alternate_outlined, size: 32, color: Colors.grey),
                              ),
                            );
                          }
                          return Container(
                            width: 120,
                            margin: const EdgeInsets.only(right: 12),
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(16),
                              image: DecorationImage(
                                image: FileImage(_selectedFiles[index]),
                                fit: BoxFit.cover,
                              ),
                            ),
                            child: Stack(
                              children: [
                                Positioned(
                                  right: 4,
                                  top: 4,
                                  child: GestureDetector(
                                    onTap: () => setState(() => _selectedFiles.removeAt(index)),
                                    child: const CircleAvatar(
                                      radius: 12,
                                      backgroundColor: Colors.black54,
                                      child: Icon(Icons.close, size: 14, color: Colors.white),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          );
                        },
                      ),
                    ),
                    const SizedBox(height: 24),
                    TextFormField(
                      controller: _titleController,
                      decoration: const InputDecoration(labelText: 'Title', border: OutlineInputBorder()),
                      validator: (value) => value!.isEmpty ? 'Enter product title' : null,
                    ),
                    const SizedBox(height: 16),
                    TextFormField(
                      controller: _descController,
                      maxLines: 3,
                      decoration: const InputDecoration(labelText: 'Description', border: OutlineInputBorder()),
                      validator: (value) => value!.isEmpty ? 'Enter description' : null,
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        Expanded(
                          child: TextFormField(
                            controller: _priceController,
                            keyboardType: TextInputType.number,
                            decoration: const InputDecoration(labelText: 'Price ($)', border: OutlineInputBorder()),
                            validator: (value) => value!.isEmpty ? 'Enter price' : null,
                          ),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: TextFormField(
                            controller: _stockController,
                            keyboardType: TextInputType.number,
                            decoration: const InputDecoration(labelText: 'Stock Level', border: OutlineInputBorder()),
                            validator: (value) => value!.isEmpty ? 'Enter stock count' : null,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    DropdownButtonFormField<String>(
                      value: _selectedCategory,
                      decoration: const InputDecoration(labelText: 'Category', border: OutlineInputBorder()),
                      items: _categories.map((cat) {
                        return DropdownMenuItem(value: cat, child: Text(cat));
                      }).toList(),
                      onChanged: (val) => setState(() => _selectedCategory = val!),
                    ),
                    const SizedBox(height: 24),
                    const Text('Custom Specifications', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 8),
                    SwitchListTile(
                      title: const Text('Require Personalized Gift Note'),
                      value: _hasPersonalizedNote,
                      onChanged: (val) => setState(() => _hasPersonalizedNote = val),
                    ),
                    const SizedBox(height: 24),
                    ElevatedButton(
                      onPressed: _submitProduct,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(${primaryHex}),
                        foregroundColor: Colors.white,
                        minimumSize: const Size.fromHeight(56),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                      ),
                      child: const Text('Publish Aesthetic Listing', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                    ),
                  ],
                ),
              ),
            ),
    );
  }
}`
    },
    {
      name: 'product_discovery_screen.dart',
      path: 'lib/screens/customer/product_discovery_screen.dart',
      language: 'dart',
      description: 'The discovery home. Features a horizontal category browser, dynamic grid, search field, and cards built on Google Material 3 matching the reference layout.',
      content: `import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '../../models/product_model.dart';
import 'product_detail_screen.dart';

class ProductDiscoveryScreen extends StatefulWidget {
  const ProductDiscoveryScreen({super.key});

  @override
  State<ProductDiscoveryScreen> createState() => _ProductDiscoveryScreenState();
}

class _ProductDiscoveryScreenState extends State<ProductDiscoveryScreen> {
  String _selectedCategory = 'All';
  final List<String> _categories = ['All', 'Clothing', 'Gifts', 'Bouquets', 'Aesthetic'];
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: CustomScrollView(
          slivers: [
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 24, 20, 16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          '${config.appName}',
                          style: Theme.of(context).textTheme.displaySmall?.copyWith(
                            color: const Color(${primaryHex}),
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const CircleAvatar(
                          backgroundImage: NetworkImage("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%23c5c9ce'/><circle cx='100' cy='82' r='42' fill='%23ffffff'/><path d='M 25 180 C 25 135 55 120 100 120 C 145 120 175 135 175 180 Z' fill='%23ffffff'/></svg>"),
                        )
                      ],
                    ),
                    const SizedBox(height: 20),
                    // Elegant Search Bar
                    TextField(
                      controller: _searchController,
                      decoration: InputDecoration(
                        hintText: 'Search for aesthetic items...',
                        prefixIcon: const Icon(Icons.search),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(30),
                          borderSide: BorderSide.none,
                        ),
                        filled: true,
                        fillColor: Colors.grey.shade100,
                        contentPadding: const EdgeInsets.symmetric(horizontal: 20),
                      ),
                      onChanged: (value) => setState(() => _searchQuery = value.toLowerCase()),
                    ),
                    const SizedBox(height: 24),
                    // High-quality Hero Banner
                    _buildHeroBanner(),
                    const SizedBox(height: 28),
                    // Horizontal Category Selectors
                    const Text('Browse Categories', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 12),
                    SizedBox(
                      height: 40,
                      child: ListView.builder(
                        scrollDirection: Axis.horizontal,
                        itemCount: _categories.length,
                        itemBuilder: (context, index) {
                          final cat = _categories[index];
                          final isSel = _selectedCategory == cat;
                          return Padding(
                            padding: const EdgeInsets.only(right: 8.0),
                            child: FilterChip(
                              label: Text(cat),
                              selected: isSel,
                              checkmarkColor: Colors.white,
                              selectedColor: const Color(${primaryHex}),
                              labelStyle: TextStyle(
                                color: isSel ? Colors.white : Colors.black87,
                                fontWeight: isSel ? FontWeight.bold : FontWeight.normal,
                              ),
                              onSelected: (_) => setState(() => _selectedCategory = cat),
                            ),
                          );
                        },
                      ),
                    ),
                    const SizedBox(height: 24),
                  ],
                ),
              ),
            ),
            // Stream-backed Aesthetic Product Grid
            StreamBuilder<QuerySnapshot>(
              stream: FirebaseFirestore.instance.collection('products').snapshots(),
              builder: (context, snapshot) {
                if (snapshot.connectionState == ConnectionState.waiting) {
                  return const SliverToBoxAdapter(child: Center(child: CircularProgressIndicator()));
                }
                if (!snapshot.hasData || snapshot.data!.docs.isEmpty) {
                  return const SliverToBoxAdapter(
                    child: Center(child: Text('No beautiful listings found.')),
                  );
                }

                // Client filter for Demo
                final products = snapshot.data!.docs
                    .map((doc) => Product.fromFirestore(doc))
                    .where((p) {
                      final matchCat = _selectedCategory == 'All' || p.category == _selectedCategory;
                      final matchSearch = p.title.toLowerCase().contains(_searchQuery) ||
                          p.description.toLowerCase().contains(_searchQuery);
                      return matchCat && matchSearch;
                    }).toList();

                return SliverPadding(
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  sliver: SliverGrid(
                    gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 2,
                      mainAxisSpacing: 16,
                      crossAxisSpacing: 16,
                      childAspectRatio: 0.72,
                    ),
                    delegate: SliverChildBuilderDelegate(
                      (context, index) {
                        final product = products[index];
                        return _buildProductCard(product);
                      },
                      childCount: products.length,
                    ),
                  ),
                );
              },
            ),
            const SliverToBoxAdapter(child: SizedBox(height: 40)),
          ],
        ),
      ),
    );
  }

  Widget _buildHeroBanner() {
    return Container(
      width: double.infinity,
      height: 180,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(24),
        gradient: LinearGradient(
          colors: [const Color(${primaryHex}), const Color(${primaryHex}).withOpacity(0.7)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
      ),
      child: Stack(
        children: [
          Positioned(
            right: -20,
            bottom: -20,
            child: Icon(Icons.spa, size: 200, color: Colors.white.withOpacity(0.12)),
          ),
          Padding(
            padding: const EdgeInsets.all(24.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, py: 4),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Text('New Collection', style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)),
                ),
                const SizedBox(height: 10),
                const Text(
                  'Find Your Style,\\nLove Your Look',
                  style: TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.bold, height: 1.2),
                ),
                const SizedBox(height: 14),
                ElevatedButton(
                  onPressed: () {},
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.white,
                    foregroundColor: const Color(${primaryHex}),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
                    elevation: 0,
                  ),
                  child: const Text('Shop Now', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                )
              ],
            ),
          )
        ],
      ),
    );
  }

  Widget _buildProductCard(Product product) {
    return GestureDetector(
      onTap: () => Navigator.push(
        context,
        MaterialPageRoute(builder: (_) => ProductDetailScreen(product: product)),
      ),
      child: Container(
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          boxShadow: [
            BoxShadow(color: Colors.black.withOpacity(0.02), blurRadius: 10, offset: const Offset(0, 4)),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Product image
            Expanded(
              child: Container(
                decoration: BoxDecoration(
                  borderRadius: const BorderRadius.vertical(top: Radius.circular(16)),
                  image: DecorationImage(
                    image: NetworkImage(product.mediaUrls.isNotEmpty ? product.mediaUrls.first : 'https://placehold.co/300'),
                    fit: BoxFit.cover,
                  ),
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(12.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    product.title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    product.category,
                    style: TextStyle(color: Colors.grey.shade500, fontSize: 11),
                  ),
                  const SizedBox(height: 6),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        '\\$\${product.price.toStringAsFixed(2)}',
                        style: const TextStyle(fontWeight: FontWeight.bold, color: Color(${primaryHex}), fontSize: 15),
                      ),
                      Container(
                        padding: const EdgeInsets.all(6),
                        decoration: BoxDecoration(
                          color: const Color(${primaryHex}).withOpacity(0.1),
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(Icons.add, size: 16, color: Color(${primaryHex})),
                      ),
                    ],
                  )
                ],
              ),
            )
          ],
        ),
      ),
    );
  }
}`
    }
  ];
};
