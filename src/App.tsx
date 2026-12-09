import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Sidebar from './components/Sidebar';
import RightSidebar from './components/RightSidebar';
import CustomerView from './components/CustomerView';
import SellerView from './components/SellerView';
import LoginScreen from './components/LoginScreen';
import AdminView from './components/AdminView';
import { Product, CartItem, Order, UserProfile, ProductReview, PromoSlide, Coupon, SEOSettings } from './types';
import { INITIAL_PRODUCTS, INITIAL_ORDERS } from './data';
import { INITIAL_REVIEWS } from './initialReviews';
import { ShoppingBag, CheckCircle, ArrowRight, ShieldCheck, X, Lock } from 'lucide-react';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, collection, getDocs, setDoc, onSnapshot, deleteDoc } from 'firebase/firestore';

const NORMAL_SELLER_PFP = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%23c5c9ce'/><circle cx='100' cy='82' r='42' fill='%23ffffff'/><path d='M 25 180 C 25 135 55 120 100 120 C 145 120 175 135 175 180 Z' fill='%23ffffff'/></svg>";

export default function App() {
  // Main states
  const [user, setUser] = useState<UserProfile | null>(null);
  const [currentRole, setCurrentRole] = useState<'customer' | 'seller' | 'admin'>('customer');
  const [activeTab, setActiveTab] = useState('home');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('skylark_dark_mode') === 'true';
  });
  const [authLoading, setAuthLoading] = useState(true);

  // Sync dark class on document element & persist preference
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      localStorage.setItem('skylark_dark_mode', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      localStorage.setItem('skylark_dark_mode', 'false');
    }
  }, [isDarkMode]);

  // Auth session listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const isTargetSeller = (firebaseUser.email || '').toLowerCase() === 'rajeshmeitram3@gmail.com';
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            let profile = userDoc.data() as UserProfile;
            let needsUpdate = false;
            if (isTargetSeller && profile.role !== 'seller') {
              profile = { ...profile, role: 'seller' };
              needsUpdate = true;
            }
            if (profile.role === 'seller' || isTargetSeller || !profile.photoUrl || profile.photoUrl.includes('photo-1534528741775')) {
              profile = { ...profile, photoUrl: NORMAL_SELLER_PFP };
              needsUpdate = true;
            }
            if (needsUpdate) {
              await setDoc(userDocRef, profile);
            }
            setUser(profile);
            setCurrentRole(profile.role);
          } else {
            // Fallback profile if custom document doesn't exist yet
            const fallbackProfile: UserProfile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              role: isTargetSeller ? 'seller' : 'customer',
              displayName: firebaseUser.displayName || 'Aesthetic Explorer',
              photoUrl: NORMAL_SELLER_PFP
            };
            await setDoc(userDocRef, fallbackProfile);
            setUser(fallbackProfile);
            setCurrentRole(fallbackProfile.role);
          }
        } catch (error) {
          console.error("Error loading user profile from Firestore:", error);
          // Fallback profile if Firestore read is restricted or has missing permissions
          const fallbackProfile: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            role: isTargetSeller ? 'seller' : 'customer',
            displayName: firebaseUser.displayName || 'Aesthetic Explorer',
            photoUrl: NORMAL_SELLER_PFP
          };
          setUser(fallbackProfile);
          setCurrentRole(fallbackProfile.role);
        }
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Home promotion banners dynamic state managed by Admin
  const [promoSlides, setPromoSlides] = useState<PromoSlide[]>([
    {
      id: 'slide-1',
      tag: "New Collection",
      title: "Find Your Style,\nLove Your Look ✨",
      desc: "Discover the latest trends in aesthetic clothing, fresh bouquets, luxury home decor, and lifestyle statement pieces.",
      buttonText: "Shop Now",
      gradient: "from-purple-100 via-indigo-100 to-rose-100",
      isDark: false,
      iconName: "Sparkles",
      image: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&auto=format&fit=crop&q=80",
      isActive: true,
      actionCategory: "Clothing"
    },
    {
      id: 'slide-2',
      tag: "Special Offer",
      title: "Summer Sale\nUp to 50% Off",
      desc: "Luxe aesthetic clothing, decor & flowers at half price.",
      buttonText: "Shop Sale",
      gradient: "from-indigo-600 to-purple-500",
      isDark: true,
      iconName: "ShoppingBag",
      isActive: true,
      actionCategory: "All"
    },
    {
      id: 'slide-3',
      tag: "Flash Deal",
      title: "BOGO Floral\nBouquets",
      desc: "Buy one fresh bouquet, get another 50% off with code BOGOBLOOM.",
      buttonText: "View Flowers",
      gradient: "from-rose-500 to-pink-500",
      isDark: true,
      iconName: "Sparkles",
      isActive: true,
      actionCategory: "Bouquets"
    },
    {
      id: 'slide-4',
      tag: "Member Perk",
      title: "Free Premium\nWrapping",
      desc: "Choose beautiful custom wrapping paper and silk ribbons for any order.",
      buttonText: "Explore Gifts",
      gradient: "from-teal-600 to-emerald-500",
      isDark: true,
      iconName: "Gift",
      isActive: true,
      actionCategory: "Gifts"
    }
  ]);

  // Coupons dynamic state managed by Admin
  const [coupons, setCoupons] = useState<Coupon[]>([
    {
      code: "ONLY2RS",
      discount: 0,
      fixedUnitPrice: 2,
      freeShipping: true,
      isActive: true,
      description: "Get any product for only ₹2 with free shipping when applied!"
    },
    {
      code: "AESTHETIC20",
      discount: 0.20,
      isActive: true,
      description: "Save 20% on any item storewide, no minimum purchase."
    },
    {
      code: "SKYLARKWELCOME",
      discount: 0.15,
      isActive: true,
      description: "Welcome discount for your first checkout."
    }
  ]);

  // SEO settings dynamic state managed by Admin
  const [seoSettings, setSeoSettings] = useState<SEOSettings>({
    metaTitle: 'Skylark Store - Aesthetic Fashion & Boutiques Marketplace',
    metaDescription: 'Discover clean, curated minimalist clothing collections, fresh boutique floral bouquets, and aesthetic homeware gifts on Skylark Marketplace.',
    metaKeywords: 'aesthetic fashion, minimalist boutique, curated gifts, fresh flower bouquets, skylark marketplace',
    ogTitle: 'Skylark Store: Elegant Minimalist Curated Marketplace',
    ogDescription: 'Curated aesthetic lifestyle pieces, designer outfits, botanical blooms, and bespoke gifts with fast courier delivery.',
    ogImage: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1200&auto=format&fit=crop&q=80',
    ogUrl: window.location.href || 'https://skylarkstore.com',
    twitterCard: 'summary_large_image'
  });

  // Dynamic Browser SEO Metadata Updater
  useEffect(() => {
    // 1. Title
    document.title = seoSettings.metaTitle;

    // Helper to get or create a tag
    const updateOrCreateMeta = (attrName: string, attrVal: string, contentVal: string, keyName = 'content') => {
      let element = document.querySelector(`meta[${attrName}="${attrVal}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attrName, attrVal);
        document.head.appendChild(element);
      }
      element.setAttribute(keyName, contentVal);
    };

    // 2. Meta Description
    updateOrCreateMeta('name', 'description', seoSettings.metaDescription);

    // 3. Meta Keywords
    updateOrCreateMeta('name', 'keywords', seoSettings.metaKeywords);

    // 4. OG Title
    updateOrCreateMeta('property', 'og:title', seoSettings.ogTitle);

    // 5. OG Description
    updateOrCreateMeta('property', 'og:description', seoSettings.ogDescription);

    // 6. OG Image
    updateOrCreateMeta('property', 'og:image', seoSettings.ogImage);

    // 7. OG URL
    updateOrCreateMeta('property', 'og:url', seoSettings.ogUrl);

    // 8. Twitter Card
    updateOrCreateMeta('name', 'twitter:card', seoSettings.twitterCard);
    updateOrCreateMeta('name', 'twitter:title', seoSettings.ogTitle);
    updateOrCreateMeta('name', 'twitter:description', seoSettings.ogDescription);
    updateOrCreateMeta('name', 'twitter:image', seoSettings.ogImage);
  }, [seoSettings]);

  // Verification dialog state
  const [isSellerVerifyOpen, setIsSellerVerifyOpen] = useState(false);
  const [verifyPassword, setVerifyPassword] = useState('');
  const [verifyError, setVerifyError] = useState<string | null>(null);

  // Toggle drawer states
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Firestore States
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  // Sync products from Firestore on initial mount (Real-time listener)
  useEffect(() => {
    const cleanUndefined = (obj: any): any => {
      if (obj === null || obj === undefined) return null;
      if (Array.isArray(obj)) {
        return obj.map(item => (typeof item === 'object' ? cleanUndefined(item) : item));
      }
      if (typeof obj === 'object') {
        const cleaned: any = {};
        for (const key in obj) {
          if (obj[key] !== undefined) {
            cleaned[key] = typeof obj[key] === 'object' ? cleanUndefined(obj[key]) : obj[key];
          }
        }
        return cleaned;
      }
      return obj;
    };

    const unsubscribe = onSnapshot(collection(db, 'products'), async (querySnapshot) => {
      const loadedProducts: Product[] = [];
      querySnapshot.forEach((doc) => {
        loadedProducts.push({ id: doc.id, ...doc.data() } as Product);
      });
      
      if (loadedProducts.length === 0) {
        console.log("Firestore 'products' collection is empty. Seeding INITIAL_PRODUCTS...");
        try {
          for (const prod of INITIAL_PRODUCTS) {
            const cleaned = cleanUndefined(prod);
            await setDoc(doc(db, 'products', prod.id), cleaned);
          }
        } catch (err) {
          console.error("Error seeding initial products to Firestore:", err);
          setIsLoadingProducts(false);
        }
      } else {
        // Heal known broken image URLs from old Firestore seed data
        const healedProducts = loadedProducts.map(p => {
          if (p.id === 'prod-12' && p.mediaUrls?.[0]?.includes('1596790011558-74402a55928d')) {
            const fixedUrls = [
              'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&auto=format&fit=crop&q=80',
              'https://images.unsplash.com/photo-1506368249639-73a05d6f6488?w=600&auto=format&fit=crop&q=80'
            ];
            // Silently update Firestore document so future loads are clean
            setDoc(doc(db, 'products', p.id), cleanUndefined({ ...p, mediaUrls: fixedUrls }), { merge: true }).catch(() => {});
            return { ...p, mediaUrls: fixedUrls };
          }
          return p;
        });

        // Sort by createdAt descending so newest products are displayed first
        healedProducts.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        // Deduplicate to prevent duplicate product keys in UI elements
        const uniqueProducts: Product[] = [];
        const seenIds = new Set<string>();
        for (const p of healedProducts) {
          if (!seenIds.has(p.id)) {
            seenIds.add(p.id);
            uniqueProducts.push(p);
          }
        }
        setProducts(uniqueProducts);
        setIsLoadingProducts(false);
      }
    }, (error) => {
      console.warn("Could not load products from Firestore on snapshot:", error);
      setIsLoadingProducts(false);
    });

    return () => unsubscribe();
  }, []);

  const handleRefreshProducts = async () => {
    try {
      const cleanUndefined = (obj: any): any => {
        if (obj === null || obj === undefined) return null;
        if (Array.isArray(obj)) {
          return obj.map(item => (typeof item === 'object' ? cleanUndefined(item) : item));
        }
        if (typeof obj === 'object') {
          const cleaned: any = {};
          for (const key in obj) {
            if (obj[key] !== undefined) {
              cleaned[key] = typeof obj[key] === 'object' ? cleanUndefined(obj[key]) : obj[key];
            }
          }
          return cleaned;
        }
        return obj;
      };

      const querySnapshot = await getDocs(collection(db, 'products'));
      const loadedProducts: Product[] = [];
      querySnapshot.forEach((doc) => {
        loadedProducts.push({ id: doc.id, ...doc.data() } as Product);
      });

      if (loadedProducts.length === 0) {
        console.log("Firestore 'products' collection is empty during refresh. Seeding INITIAL_PRODUCTS...");
        for (const prod of INITIAL_PRODUCTS) {
          const cleaned = cleanUndefined(prod);
          await setDoc(doc(db, 'products', prod.id), cleaned);
        }
      } else {
        // Sort by createdAt descending
        loadedProducts.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        // Deduplicate to prevent duplicate product keys in UI elements
        const uniqueProducts: Product[] = [];
        const seenIds = new Set<string>();
        for (const p of loadedProducts) {
          if (!seenIds.has(p.id)) {
            seenIds.add(p.id);
            uniqueProducts.push(p);
          }
        }
        setProducts(uniqueProducts);
      }
    } catch (error) {
      console.warn("Could not refresh products from Firestore:", error);
    }
  };

  const [cart, setCartState] = useState<CartItem[]>([]);

  // Sync cart changes to Firestore
  const syncCartToFirestore = async (oldCart: CartItem[], newCart: CartItem[], uid: string) => {
    try {
      const oldIds = new Set(oldCart.map(item => item.id));
      const newIds = new Set(newCart.map(item => item.id));

      const cleanUndefined = (obj: any): any => {
        if (obj === null || obj === undefined) return null;
        if (Array.isArray(obj)) {
          return obj.map(item => (typeof item === 'object' ? cleanUndefined(item) : item));
        }
        if (typeof obj === 'object') {
          const cleaned: any = {};
          for (const key in obj) {
            if (obj[key] !== undefined) {
              cleaned[key] = typeof obj[key] === 'object' ? cleanUndefined(obj[key]) : obj[key];
            }
          }
          return cleaned;
        }
        return obj;
      };

      // Delete removed items
      for (const item of oldCart) {
        if (!newIds.has(item.id)) {
          const docRef = doc(db, 'users', uid, 'cart', item.id);
          await deleteDoc(docRef);
        }
      }

      // Add or update items
      for (const item of newCart) {
        const docRef = doc(db, 'users', uid, 'cart', item.id);
        const cleaned = cleanUndefined(item);
        await setDoc(docRef, cleaned);
      }
    } catch (err) {
      console.error("Error syncing cart changes to Firestore:", err);
    }
  };

  const setCart = (value: React.SetStateAction<CartItem[]>) => {
    setCartState((prev) => {
      const nextCart = typeof value === 'function' ? (value as (prev: CartItem[]) => CartItem[])(prev) : value;
      if (user?.uid) {
        syncCartToFirestore(prev, nextCart, user.uid);
      }
      return nextCart;
    });
  };

  // Load user's cart on login or user profile changes
  useEffect(() => {
    if (!user) {
      setCartState([]);
      return;
    }

    const loadCart = async () => {
      try {
        const cartColRef = collection(db, 'users', user.uid, 'cart');
        const cartSnapshot = await getDocs(cartColRef);
        const loadedCart: CartItem[] = [];
        cartSnapshot.forEach((doc) => {
          loadedCart.push({ id: doc.id, ...doc.data() } as CartItem);
        });
        setCartState(loadedCart);
      } catch (error) {
        console.error("Error loading cart from Firestore:", error);
      }
    };

    loadCart();
  }, [user]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrdersState] = useState<Order[]>([]);

  // Real-time Order Seeding & Sync
  useEffect(() => {
    const seedOrders = async () => {
      try {
        // Clean up old trial orders to ensure they are deleted completely from Firestore
        const oldTrialDocs = ['order-101', 'order-102', 'order-801', 'order-802', 'order-803'];
        for (const oldId of oldTrialDocs) {
          await deleteDoc(doc(db, 'orders', oldId));
        }
      } catch (err) {
        console.warn("Could not handle order cleanup:", err);
      }
    };
    seedOrders();
  }, [user]);

  // Sync orders changes to Firestore
  const syncOrdersToFirestore = async (oldOrders: Order[], newOrders: Order[]) => {
    try {
      const cleanUndefined = (obj: any): any => {
        if (obj === null || obj === undefined) return null;
        if (Array.isArray(obj)) {
          return obj.map(item => (typeof item === 'object' ? cleanUndefined(item) : item));
        }
        if (typeof obj === 'object') {
          const cleaned: any = {};
          for (const key in obj) {
            if (obj[key] !== undefined) {
              cleaned[key] = typeof obj[key] === 'object' ? cleanUndefined(obj[key]) : obj[key];
            }
          }
          return cleaned;
        }
        return obj;
      };

      const oldMap = new Map(oldOrders.map(o => [o.id, o]));
      const newMap = new Map(newOrders.map(o => [o.id, o]));

      // Add or update
      for (const [id, order] of newMap.entries()) {
        const oldOrd = oldMap.get(id);
        if (!oldOrd || JSON.stringify(oldOrd) !== JSON.stringify(order)) {
          const docRef = doc(db, 'orders', id);
          await setDoc(docRef, cleanUndefined(order));
        }
      }

      // Delete if removed
      for (const id of oldMap.keys()) {
        if (!newMap.has(id)) {
          const docRef = doc(db, 'orders', id);
          await deleteDoc(docRef);
        }
      }
    } catch (err) {
      console.error("Error syncing orders to Firestore:", err);
    }
  };

  const setOrders = (value: React.SetStateAction<Order[]>) => {
    setOrdersState((prev) => {
      const nextOrders = typeof value === 'function' ? (value as (prev: Order[]) => Order[])(prev) : value;
      syncOrdersToFirestore(prev, nextOrders);
      return nextOrders;
    });
  };

  // Load/sync orders from Firestore in real-time
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'orders'), (querySnapshot) => {
      const loadedOrders: Order[] = [];
      querySnapshot.forEach((doc) => {
        loadedOrders.push({ id: doc.id, ...doc.data() } as Order);
      });

      // Sort by timestamp descending
      loadedOrders.sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
      setOrdersState(loadedOrders);
    }, (error) => {
      console.warn("Could not load orders from Firestore on snapshot:", error);
    });

    return () => unsubscribe();
  }, []);

  const [reviews, setReviews] = useState<ProductReview[]>(INITIAL_REVIEWS);
  const [selectedProductForModal, setSelectedProductForModal] = useState<Product | null>(null);

  const handleReviewSubmit = (newReviewData: Omit<ProductReview, 'id' | 'date'>) => {
    const newReview: ProductReview = {
      ...newReviewData,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString()
    };

    setReviews(prev => [newReview, ...prev]);

    // Update product average rating & reviewsCount dynamically
    setProducts(prevProducts => prevProducts.map(p => {
      if (p.id === newReviewData.productId) {
        const oldCount = p.reviewsCount || 0;
        const oldRating = p.rating || 0;
        const newCount = oldCount + 1;
        const newRating = parseFloat((((oldRating * oldCount) + newReviewData.rating) / newCount).toFixed(1));
        return {
          ...p,
          reviewsCount: newCount,
          rating: newRating
        };
      }
      return p;
    }));

    // Sync active details modal if open
    setSelectedProductForModal(prev => {
      if (prev && prev.id === newReviewData.productId) {
        const oldCount = prev.reviewsCount || 0;
        const oldRating = prev.rating || 0;
        const newCount = oldCount + 1;
        const newRating = parseFloat((((oldRating * oldCount) + newReviewData.rating) / newCount).toFixed(1));
        return {
          ...prev,
          reviewsCount: newCount,
          rating: newRating
        };
      }
      return prev;
    });
  };

  const handleSellerReply = (reviewId: string, replyText: string) => {
    setReviews(prev => prev.map(r => {
      if (r.id === reviewId) {
        return {
          ...r,
          reply: replyText,
          replyDate: new Date().toISOString()
        };
      }
      return r;
    }));
  };

  // Success Notification state
  const [showNotification, setShowNotification] = useState(false);
  const [lastOrderDetails, setLastOrderDetails] = useState<{ id: string; amount: number; paymentMethod?: string } | null>(null);

  // Ref to avoid pushing history entry when navigating via browser back/forward buttons
  const isPopStateNavRef = useRef(false);

  // Synchronize history entry on tab change
  const handleSetActiveTab: React.Dispatch<React.SetStateAction<string>> = (value) => {
    setActiveTab(prev => {
      const nextTab = typeof value === 'function' ? value(prev) : value;
      if (nextTab === prev && !isSidebarOpen && !isCartOpen && !selectedProductForModal) {
        return prev;
      }

      if (isSidebarOpen) setIsSidebarOpen(false);
      if (isCartOpen) setIsCartOpen(false);
      if (selectedProductForModal) setSelectedProductForModal(null);

      if (!isPopStateNavRef.current) {
        window.history.pushState({ tab: nextTab, role: currentRole, timestamp: Date.now() }, '');
      }
      return nextTab;
    });
  };

  // Browser physical back button & history popstate handler
  useEffect(() => {
    // Ensure initial entry in browser history has the base tab state
    if (!window.history.state || !window.history.state.tab) {
      window.history.replaceState({ tab: 'home', role: 'customer', timestamp: Date.now() }, '');
    }

    const handlePopState = (e: PopStateEvent) => {
      isPopStateNavRef.current = true;

      // Close root overlays if open
      if (isSidebarOpen) setIsSidebarOpen(false);
      if (isCartOpen) setIsCartOpen(false);
      if (selectedProductForModal) setSelectedProductForModal(null);

      // Restore activeTab from history state (defaults to 'home' for customer)
      const fallbackTab = currentRole === 'customer' ? 'home' : currentRole === 'seller' ? 'seller-dashboard' : 'admin-banners';
      const targetTab = e.state?.tab || fallbackTab;
      setActiveTab(targetTab);

      setTimeout(() => {
        isPopStateNavRef.current = false;
      }, 60);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isSidebarOpen, isCartOpen, selectedProductForModal, currentRole]);

  // Sidebar toggle with history state support
  const handleToggleSidebar = () => {
    if (!isSidebarOpen) {
      if (!isPopStateNavRef.current) {
        window.history.pushState({ tab: activeTab, overlay: 'sidebar', role: currentRole }, '');
      }
      setIsSidebarOpen(true);
    } else {
      if (window.history.state?.overlay === 'sidebar') {
        window.history.back();
      } else {
        setIsSidebarOpen(false);
      }
    }
  };

  const handleCloseSidebar = () => {
    if (window.history.state?.overlay === 'sidebar') {
      window.history.back();
    } else {
      setIsSidebarOpen(false);
    }
  };

  // Cart toggle with history state support
  const handleToggleCart = () => {
    if (!isCartOpen) {
      if (!isPopStateNavRef.current) {
        window.history.pushState({ tab: activeTab, overlay: 'cart', role: currentRole }, '');
      }
      setIsCartOpen(true);
    } else {
      if (window.history.state?.overlay === 'cart') {
        window.history.back();
      } else {
        setIsCartOpen(false);
      }
    }
  };

  const handleCloseCart = () => {
    if (window.history.state?.overlay === 'cart') {
      window.history.back();
    } else {
      setIsCartOpen(false);
    }
  };

  // Product modal
  const openProductDetail = (product: Product) => {
    setSelectedProductForModal(product);
  };

  const handleSetSelectedProductForModal = (product: Product | null) => {
    setSelectedProductForModal(product);
  };

  // Synchronize defaults on tab transitions
  useEffect(() => {
    if (currentRole === 'customer') {
      setActiveTab('home');
    } else if (currentRole === 'seller') {
      setActiveTab('seller-dashboard');
    } else {
      setActiveTab('admin-banners');
    }
  }, [currentRole]);

  // Handle role switching with authorization protection
  const handleSetRole = (role: 'customer' | 'seller' | 'admin') => {
    if (role === 'seller') {
      if (user?.role === 'seller' || user?.role === 'admin') {
        setCurrentRole('seller');
      } else {
        setVerifyError(null);
        setIsSellerVerifyOpen(true);
      }
    } else if (role === 'admin') {
      if (user?.role === 'admin') {
        setCurrentRole('admin');
      } else {
        alert("Unauthorized access role. Please log in with your admin credentials.");
      }
    } else {
      setCurrentRole('customer');
    }
  };

  // Handle complete logout
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error("Error signing out from Firebase Auth:", e);
    }
    setUser(null);
    setCurrentRole('customer');
    setActiveTab('home');
    setCartState([]);
  };

  // Callback on successful secure checkout payment authorization
  const handleCheckoutSuccess = (details?: {
    shippingDetails?: {
      name: string;
      address: string;
      city: string;
      zipCode: string;
      phone: string;
    };
    customerEmail?: string;
    customerName?: string;
    totalAmount?: number;
    discountAmount?: number;
    shippingFee?: number;
    paymentMethod?: string;
    paymentStatus?: 'Pending' | 'Paid' | 'Failed' | 'COD (Pending)' | 'COD (Paid)';
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
  }) => {
    const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const totalAmount = details?.totalAmount !== undefined ? details.totalAmount : (subtotal > 0 ? subtotal + 50.00 : 0);
    const shippingFee = details?.shippingFee !== undefined ? details.shippingFee : (subtotal > 0 ? 50.00 : 0);
    const discountAmount = details?.discountAmount !== undefined ? details.discountAmount : 0;
    const orderId = `order-${Math.floor(100 + Math.random() * 900)}`;

    const paymentMethod = details?.paymentMethod || 'Razorpay (Online)';
    const isCod = paymentMethod.toLowerCase().includes('cod') || paymentMethod.toLowerCase().includes('cash on delivery');
    const paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'COD (Pending)' | 'COD (Paid)' = 
      details?.paymentStatus || (isCod ? 'COD (Pending)' : 'Paid');
    
    // Decrement item inventory stocks in Products
    setProducts(prevProducts => prevProducts.map(p => {
      const cartItem = cart.find(item => item.product.id === p.id);
      if (cartItem) {
        return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
      }
      return p;
    }));

    // Create a new Firestore-representative Order document
    const newOrder: Order = {
      id: orderId,
      customerId: user?.uid || 'cust-1',
      customerName: details?.customerName || user?.displayName || 'Alina Putri',
      customerEmail: details?.customerEmail || user?.email || 'alina.putri@aesthetic.com',
      productList: cart.map(item => ({
        productId: item.product.id,
        title: item.product.title,
        quantity: item.quantity,
        price: item.product.price,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
        giftNote: item.giftNote,
        mediaUrl: item.product.mediaUrls[0]
      })),
      totalAmount,
      discountAmount,
      shippingFee,
      paymentMethod,
      paymentStatus,
      ...(details?.razorpayOrderId ? { razorpayOrderId: details.razorpayOrderId } : {}),
      ...(details?.razorpayPaymentId ? { razorpayPaymentId: details.razorpayPaymentId } : {}),
      orderStatus: 'Processing',
      shippingDetails: {
        name: details?.shippingDetails?.name || user?.shippingAddress?.name || user?.displayName || 'Alina Putri',
        address: details?.shippingDetails?.address || user?.shippingAddress?.address || 'Jl. Senopati No. 45, Kebayoran Baru',
        city: details?.shippingDetails?.city || user?.shippingAddress?.city || 'Jakarta Selatan',
        zipCode: details?.shippingDetails?.zipCode || user?.shippingAddress?.zipCode || '12190',
        phone: details?.shippingDetails?.phone || user?.shippingAddress?.phone || '+62 812-3456-7890'
      },
      timestamp: new Date().toISOString()
    };

    setOrders(prev => [newOrder, ...prev]);
    setLastOrderDetails({ id: orderId, amount: totalAmount, paymentMethod });
    setShowNotification(true);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600 mb-4"></div>
        <p className="text-xs font-bold text-stone-500 uppercase tracking-widest">Securing connection...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen isDarkMode={isDarkMode} onLogin={(u) => { setUser(u); setCurrentRole(u.role); }} />;
  }

  return (
    <div className={`flex h-screen overflow-hidden font-sans select-none antialiased ${isDarkMode ? 'dark bg-stone-950 text-stone-100' : 'bg-stone-50 text-stone-800'}`}>
      
      {/* Sidebar backdrop overlay */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-stone-950/40 backdrop-blur-xs z-30 transition-opacity duration-300"
        />
      )}

      {/* Left Sidebar slide drawer */}
      <div className={`fixed inset-y-0 left-0 z-40 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out w-64 shadow-2xl shrink-0`}>
        <Sidebar
          activeTab={activeTab}
          setActiveTab={handleSetActiveTab}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          currentRole={currentRole}
          setCurrentRole={handleSetRole}
          onClose={handleCloseSidebar}
          user={user}
          onLogout={handleLogout}
        />
      </div>

      {/* Main Core Workspace Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        
        {currentRole === 'customer' ? (
          /* Customer discovery grids and detail modals */
          <div className="flex-1 flex min-w-0 overflow-hidden relative">
            <CustomerView
              products={products}
              isLoadingProducts={isLoadingProducts}
              activeTab={activeTab}
              setActiveTab={handleSetActiveTab}
              cart={cart}
              setCart={setCart}
              onOpenProductDetail={openProductDetail}
              selectedProductForModal={selectedProductForModal}
              setSelectedProductForModal={handleSetSelectedProductForModal}
              isDarkMode={isDarkMode}
              orders={orders.filter(ord => {
                const isOwnOrder = (user && ord.customerId === user.uid) || 
                                   (user && ord.customerEmail === user.email) ||
                                   ord.customerId === 'cust-1'; // fallback/tutorial orders
                const isCleared = ord.customerCleared === true;
                return isOwnOrder && !isCleared;
              })}
              setOrders={setOrders}
              wishlist={wishlist}
              setWishlist={setWishlist}
              onToggleSidebar={handleToggleSidebar}
              onToggleCart={handleToggleCart}
              onCheckoutSuccess={handleCheckoutSuccess}
              reviews={reviews}
              onAddReview={handleReviewSubmit}
              promoSlides={promoSlides}
              coupons={coupons}
              user={user}
              onUpdateProfile={(updated) => setUser(updated)}
              onRefreshProducts={handleRefreshProducts}
            />

            {/* Cart backdrop overlay & Right Shopping Cart slide drawer with Framer Motion */}
            <AnimatePresence>
              {isCartOpen && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={handleCloseCart}
                    className="fixed inset-0 bg-stone-950/40 backdrop-blur-xs z-30"
                  />

                  <motion.div
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ type: 'spring', damping: 25, stiffness: 260 }}
                    className="fixed inset-y-0 right-0 z-40 w-80 shadow-2xl bg-white h-full"
                  >
                    <RightSidebar
                      cart={cart}
                      setCart={setCart}
                      products={products}
                      coupons={coupons}
                      user={user}
                      onOpenProductDetail={openProductDetail}
                      onCheckoutSuccess={handleCheckoutSuccess}
                      onClose={handleCloseCart}
                    />
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        ) : currentRole === 'seller' ? (
          /* Seller Management Panel Console */
          <SellerView
            products={products}
            isLoadingProducts={isLoadingProducts}
            setProducts={setProducts}
            orders={orders}
            setOrders={setOrders}
            activeTab={activeTab}
            setActiveTab={handleSetActiveTab}
            isDarkMode={isDarkMode}
            onToggleSidebar={handleToggleSidebar}
            reviews={reviews}
            onAddReply={handleSellerReply}
          />
        ) : (
          /* Administrator Website Control Center */
          <AdminView
            products={products}
            orders={orders}
            promoSlides={promoSlides}
            setPromoSlides={setPromoSlides}
            coupons={coupons}
            setCoupons={setCoupons}
            isDarkMode={isDarkMode}
            onToggleSidebar={handleToggleSidebar}
            user={user}
            activeTab={activeTab}
            setActiveTab={handleSetActiveTab}
            seoSettings={seoSettings}
            setSeoSettings={setSeoSettings}
            onLogout={handleLogout}
          />
        )}

        {/* Real-time sync Success notification banner toast */}
        {showNotification && lastOrderDetails && (
          <div className="fixed top-6 right-6 z-50 max-w-sm bg-white border border-stone-150 rounded-2xl shadow-2xl p-5 border-l-4 border-l-indigo-600 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex items-start gap-3">
              <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h4 className="text-xs font-bold text-stone-900">
                    {lastOrderDetails.paymentMethod?.toLowerCase().includes('cod') || lastOrderDetails.paymentMethod?.toLowerCase().includes('cash')
                      ? 'Cash on Delivery Order Placed'
                      : 'Payment Authorized Successfully'}
                  </h4>
                  <button onClick={() => setShowNotification(false)} className="text-stone-300 hover:text-stone-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[11px] text-stone-500 font-medium mt-1">
                  {lastOrderDetails.paymentMethod?.toLowerCase().includes('cod') || lastOrderDetails.paymentMethod?.toLowerCase().includes('cash')
                    ? <>Order placed via <span className="font-bold text-amber-700">Cash on Delivery (₹{lastOrderDetails.amount.toFixed(2)})</span>. Cash or UPI QR will be collected on delivery. Saved under <span className="font-mono text-xs text-stone-600">/orders/{lastOrderDetails.id}</span>.</>
                    : <>Razorpay authorized <span className="font-bold text-indigo-600">₹{lastOrderDetails.amount.toFixed(2)}</span>. Transaction saved securely in Firestore under <span className="font-mono text-xs text-stone-600">/orders/{lastOrderDetails.id}</span>.</>}
                </p>

              </div>
            </div>
          </div>
        )}

        {/* Seller Portal Secure Verification Dialog */}
        {isSellerVerifyOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/45 backdrop-blur-xs">
            <div className="w-full max-w-sm bg-white border border-stone-150 rounded-2xl shadow-2xl p-6 animate-in zoom-in-95 duration-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
                  <Lock className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-stone-900">Seller Authorization Required</h3>
                  <p className="text-[10px] text-stone-400 font-medium">Please verify your credentials</p>
                </div>
              </div>
              
              <p className="text-[11px] text-stone-500 font-medium leading-relaxed mb-4">
                This dashboard contains sensitive financial invoices, customer orders, and store inventory. Enter the seller passcode to proceed.
              </p>

              <form onSubmit={(e) => {
                e.preventDefault();
                if (verifyPassword === 'seller123') {
                  setIsSellerVerifyOpen(false);
                  setVerifyPassword('');
                  setVerifyError(null);
                  setCurrentRole('seller');
                  
                  if (user) {
                    setUser({
                      ...user,
                      role: 'seller',
                      displayName: user.displayName === 'Alina Putri' ? 'Skylark Seller Admin' : user.displayName
                    });
                  }
                } else {
                  setVerifyError('Incorrect Administrator password. Try "seller123".');
                }
              }} className="space-y-3">
                {verifyError && (
                  <p className="text-[10px] font-bold text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-100">
                    {verifyError}
                  </p>
                )}

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider px-1">
                      Seller Password
                    </label>
                    <span className="text-[9px] font-mono font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-sm">
                      Hint: seller123
                    </span>
                  </div>
                  <input
                    type="password"
                    required
                    autoFocus
                    placeholder="••••••••"
                    value={verifyPassword}
                    onChange={(e) => setVerifyPassword(e.target.value)}
                    className="w-full px-3 py-2.5 bg-stone-50 border border-stone-150 rounded-xl text-stone-900 text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSellerVerifyOpen(false);
                      setVerifyPassword('');
                      setVerifyError(null);
                    }}
                    className="flex-1 py-2 text-xs font-bold text-stone-500 hover:text-stone-800 bg-stone-100 hover:bg-stone-200/70 rounded-xl transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verify Access
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
