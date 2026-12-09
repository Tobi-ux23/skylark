import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../firebase';
import { collection, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import {
  UploadCloud,
  Layers,
  ShoppingBag,
  TrendingUp,
  Plus,
  Minus,
  CheckCircle2,
  Trash2,
  AlertTriangle,
  FileImage,
  Video,
  X,
  Lock,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Menu,
  IndianRupee,
  Star,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  BarChart2,
  Reply,
  Printer,
  Receipt,
  FileText,
  Eye,
  Bell,
  Megaphone,
  Clock,
  CheckCheck,
  Search,
  SlidersHorizontal,
  LayoutDashboard,
  PlusCircle,
  Package,
  Check,
  Sparkles,
  ArrowUpRight,
  ArrowLeft,
  Grid,
  List,
  ChevronLeft,
  Edit3,
  Gift
} from 'lucide-react';
import { Product, Order, ProductReview, AppNotification } from '../types';

interface SellerViewProps {
  products: Product[];
  isLoadingProducts?: boolean;
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isDarkMode: boolean;
  onToggleSidebar?: () => void;
  reviews: ProductReview[];
  onAddReply: (reviewId: string, replyText: string) => void;
}

export default function SellerView({
  products,
  isLoadingProducts = false,
  setProducts,
  orders,
  setOrders,
  activeTab,
  setActiveTab,
  isDarkMode,
  onToggleSidebar,
  reviews,
  onAddReply
}: SellerViewProps) {
  const [selectedProductDetails, setSelectedProductDetails] = useState<Product | null>(null);
  
  // Form states for new product
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState<'Clothing' | 'Gifts' | 'Bouquets' | 'Aesthetic'>('Clothing');
  const [hasPersonalizedNote, setHasPersonalizedNote] = useState(false);
  
  // Custom specifications variant inputs
  const [customSizeInput, setCustomSizeInput] = useState('');
  const [sizes, setSizes] = useState<string[]>(['S', 'M', 'L']);
  const [customColorInput, setCustomColorInput] = useState('');
  const [colors, setColors] = useState<string[]>(['Ivory White', 'Sage Green']);
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState<Order | null>(null);
  const [expandedSaleIds, setExpandedSaleIds] = useState<Record<string, boolean>>({});

  const toggleSaleExpanded = (orderId: string) => {
    setExpandedSaleIds(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  };

  const toggleAllSales = (expand: boolean) => {
    const next: Record<string, boolean> = {};
    if (expand) {
      orders.filter(o => o.orderStatus === 'Delivered').forEach(o => { next[o.id] = true; });
    }
    setExpandedSaleIds(next);
  };

  // Search and Filter states for Mobile / Desktop convenience
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('All');
  const [salesSearchQuery, setSalesSearchQuery] = useState('');
  const [salesStatusFilter, setSalesStatusFilter] = useState<string>('All');
  const [listingSearchQuery, setListingSearchQuery] = useState('');
  const [selectedListingCategory, setSelectedListingCategory] = useState<string>('All');
  const [listingViewMode, setListingViewMode] = useState<'grid' | 'list'>('grid');

  // Media states
  const photoInputRef = React.useRef<HTMLInputElement>(null);
  const videoInputRef = React.useRef<HTMLInputElement>(null);
  const [driveUrlInput, setDriveUrlInput] = useState('');
  const [mediaFiles, setMediaFiles] = useState<{ name: string; url: string; isVideo?: boolean }[]>([
    { name: 'aesthetic_main.jpg', url: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&auto=format' }
  ]);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Custom toast notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Seller Notifications State & Real-time Listener
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'notifications'), (snapshot) => {
      const loaded: AppNotification[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data() as AppNotification;
        if (!data.recipientRole || data.recipientRole === 'all' || data.recipientRole === 'seller') {
          loaded.push({ id: doc.id, ...data });
        }
      });
      loaded.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      setNotifications(loaded);
    }, (err) => {
      console.warn("Could not sync notifications in SellerView:", err);
    });
    return () => unsubscribe();
  }, []);

  const markAllNotificationsAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    for (const notif of notifications) {
      if (!notif.read) {
        try {
          await setDoc(doc(db, 'notifications', notif.id), { ...notif, read: true }, { merge: true });
        } catch (e) {
          console.warn("Error marking notification read:", e);
        }
      }
    }
  };

  const deleteNotification = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(prev => prev.filter(n => n.id !== id));
    try {
      await deleteDoc(doc(db, 'notifications', id));
    } catch (err) {
      console.warn("Could not delete notification from Firestore:", err);
    }
  };

  const markNotificationRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    try {
      await setDoc(doc(db, 'notifications', id), { read: true }, { merge: true });
    } catch (e) {
      console.warn("Error marking read:", e);
    }
  };

  // Custom confirmation dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    title?: string;
    message: string;
    confirmText?: string;
    confirmVariant?: 'emerald' | 'rose' | 'indigo';
    onConfirm: () => void | Promise<void>;
  } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(prev => prev?.message === message ? null : prev);
    }, 5000);
  };

  const showConfirm = (
    message: string,
    onConfirm: () => void | Promise<void>,
    options?: { title?: string; confirmText?: string; confirmVariant?: 'emerald' | 'rose' | 'indigo' }
  ) => {
    setConfirmDialog({
      title: options?.title,
      message,
      confirmText: options?.confirmText,
      confirmVariant: options?.confirmVariant || 'rose',
      onConfirm,
    });
  };

  // Compress image helper to prevent Firestore document size limit issues (under 150KB)
  const compressImage = (base64Str: string, maxWidth = 1000, maxHeight = 1000, quality = 0.75): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(base64Str);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => {
        resolve(base64Str);
      };
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, isVideo: boolean) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingMedia(true);
    setUploadProgress(10);

    const reader = new FileReader();
    let progress = 10;
    const interval = setInterval(() => {
      progress += 15;
      if (progress >= 90) {
        clearInterval(interval);
      } else {
        setUploadProgress(progress);
      }
    }, 100);

    reader.onload = async (event) => {
      clearInterval(interval);
      setUploadProgress(95);
      
      let finalUrl = event.target?.result as string;

      if (!isVideo && finalUrl.startsWith('data:image')) {
        try {
          finalUrl = await compressImage(finalUrl);
        } catch (err) {
          console.warn("Could not compress image:", err);
        }
      }

      setUploadProgress(100);
      setTimeout(() => {
        setMediaFiles(prevFiles => [
          ...prevFiles,
          {
            name: file.name,
            url: finalUrl,
            isVideo
          }
        ]);
        setIsUploadingMedia(false);
      }, 200);
    };

    reader.onerror = () => {
      clearInterval(interval);
      setIsUploadingMedia(false);
      showToast("Error reading file.", 'error');
    };

    reader.readAsDataURL(file);
  };

  const parseGoogleDriveUrl = (url: string): string => {
    const fileIdMatch1 = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileIdMatch1 && fileIdMatch1[1]) {
      return `https://lh3.googleusercontent.com/d/${fileIdMatch1[1]}`;
    }
    const fileIdMatch2 = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (fileIdMatch2 && fileIdMatch2[1]) {
      return `https://lh3.googleusercontent.com/d/${fileIdMatch2[1]}`;
    }
    return url;
  };

  const handleDriveUrlAdd = () => {
    if (!driveUrlInput.trim()) return;
    const finalUrl = parseGoogleDriveUrl(driveUrlInput.trim());
    
    setMediaFiles(prev => [
      ...prev,
      {
        name: `imported_drive_${Date.now()}.jpg`,
        url: finalUrl,
        isVideo: false
      }
    ]);
    setDriveUrlInput('');
    showToast("Media item linked successfully from Google Drive / URL!", 'success');
  };

  // Stats calculation
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalOrdersCount = orders.length;
  const averageOrderValue = totalOrdersCount > 0 ? totalRevenue / totalOrdersCount : 0;
  const totalProducts = products.length;
  const pendingOrders = orders.filter(o => o.orderStatus === 'Processing').length;

  const addSize = () => {
    if (customSizeInput.trim() && !sizes.includes(customSizeInput.trim())) {
      setSizes([...sizes, customSizeInput.trim()]);
      setCustomSizeInput('');
    }
  };

  const removeSize = (sz: string) => {
    setSizes(sizes.filter(s => s !== sz));
  };

  const addColor = () => {
    if (customColorInput.trim() && !colors.includes(customColorInput.trim())) {
      setColors([...colors, customColorInput.trim()]);
      setCustomColorInput('');
    }
  };

  const removeColor = (col: string) => {
    setColors(colors.filter(c => c !== col));
  };

  const removeMedia = (idx: number) => {
    setMediaFiles(mediaFiles.filter((_, i) => i !== idx));
  };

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

  // Submit Listing to Firestore
  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !stock) {
      showToast('Please fill out all required specifications.', 'error');
      return;
    }

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      title,
      description: description || 'No description provided.',
      price: parseFloat(price),
      category,
      stock: parseInt(stock),
      mediaUrls: mediaFiles.filter(m => !m.isVideo).map(m => m.url),
      videoUrl: mediaFiles.find(m => m.isVideo)?.url,
      variants: {
        sizes: sizes.length > 0 ? sizes : undefined,
        colors: colors.length > 0 ? colors : undefined,
        hasPersonalizedNote
      },
      sellerId: 'seller-abc',
      createdAt: new Date().toISOString()
    };

    try {
      const cleanedProduct = cleanUndefined(newProduct);
      await setDoc(doc(db, 'products', newProduct.id), cleanedProduct);
      showToast(`Success: "${title}" published in Firestore!`, 'success');
      
      // Reset Form
      setTitle('');
      setDescription('');
      setPrice('');
      setStock('');
      setHasPersonalizedNote(false);
      setMediaFiles([{ name: 'aesthetic_main.jpg', url: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&auto=format' }]);
      setSizes(['S', 'M', 'L']);
      setColors(['Ivory White', 'Sage Green']);
      setActiveTab('seller-products');
    } catch (err: any) {
      console.error("Error writing product to Firestore:", err);
      showToast(`Error publishing product: ${err.message}`, 'error');
    }
  };

  // Filtered orders for search and tabs
  const filteredOrders = orders.filter(o => {
    let matchesFilter = true;
    if (orderStatusFilter === 'All') {
      matchesFilter = true;
    } else if (orderStatusFilter === 'Undelivered') {
      matchesFilter = o.orderStatus !== 'Delivered' && o.orderStatus !== 'Cancelled';
    } else if (orderStatusFilter === 'Delivered') {
      matchesFilter = o.orderStatus === 'Delivered';
    } else if (orderStatusFilter === 'Cancelled') {
      matchesFilter = o.orderStatus === 'Cancelled';
    } else {
      matchesFilter = o.orderStatus === orderStatusFilter;
    }

    const q = orderSearchQuery.toLowerCase().trim();
    if (!q) return matchesFilter;

    const matchesQuery = 
      o.id.toLowerCase().includes(q) ||
      (o.customerName && o.customerName.toLowerCase().includes(q)) ||
      (o.shippingDetails?.name && o.shippingDetails.name.toLowerCase().includes(q)) ||
      (o.shippingDetails?.city && o.shippingDetails.city.toLowerCase().includes(q)) ||
      (o.shippingDetails?.phone && o.shippingDetails.phone.includes(q)) ||
      o.productList.some(item => item.title.toLowerCase().includes(q));

    return matchesFilter && matchesQuery;
  });

  // Filtered sales for Recent Sales page (strictly delivered sales)
  const deliveredOrders = orders.filter(o => o.orderStatus === 'Delivered');
  const filteredSales = deliveredOrders.filter(o => {
    const q = salesSearchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      o.id.toLowerCase().includes(q) ||
      (o.customerName && o.customerName.toLowerCase().includes(q)) ||
      (o.shippingDetails?.name && o.shippingDetails.name.toLowerCase().includes(q)) ||
      (o.shippingDetails?.city && o.shippingDetails.city.toLowerCase().includes(q)) ||
      (o.shippingDetails?.phone && o.shippingDetails.phone.includes(q)) ||
      o.productList.some(item => item.title.toLowerCase().includes(q))
    );
  });

  // Filtered products for listings search & category filter
  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedListingCategory === 'All' || p.category === selectedListingCategory;
    const q = listingSearchQuery.toLowerCase().trim();
    if (!q) return matchesCategory;
    return matchesCategory && (
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q))
    );
  });

  const tabItems = [
    { id: 'seller-dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'seller-products', label: 'Product Listings', icon: Package, count: products.length },
    { id: 'seller-sales', label: 'Recent Sales', icon: TrendingUp, count: deliveredOrders.length },
    { id: 'seller-orders', label: 'Orders', icon: ShoppingBag, badge: pendingOrders > 0 ? pendingOrders : undefined },
    { id: 'seller-feedback', label: 'Feedback Hub', icon: Star, count: reviews.length },
  ];

  return (
    <div id="seller-scroll-container" className={`flex-1 overflow-y-auto pb-12 bg-stone-50/50 ${isDarkMode ? 'bg-stone-900 text-white' : ''}`}>
      {/* Role Lock Banner - Responsive for Mobile & Desktop */}
      <div className="bg-amber-500/10 border-b border-amber-500/20 px-3.5 sm:px-6 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-amber-900">
          <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider truncate">Seller Credentials Active</span>
          <span className="hidden sm:inline-block text-[10px] bg-amber-500/20 text-amber-800 px-2 py-0.5 rounded-full font-bold">firestore.rules</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] sm:text-xs font-bold text-emerald-700 uppercase">Live Sync</span>
        </div>
      </div>

      {/* Main Responsive Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-100 shadow-2xs">
        <div className="px-3.5 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {onToggleSidebar && (
              <button
                onClick={onToggleSidebar}
                className="p-2 sm:p-2.5 bg-stone-50 hover:bg-stone-100 rounded-xl border border-stone-200 text-stone-700 transition-all flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                title="Open Navigation Menu"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="font-sans font-black text-stone-900 text-base sm:text-lg tracking-tight truncate">
                  Partner Portal
                </h2>
                <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 text-[9px] font-bold rounded-md uppercase tracking-wider hidden xs:inline-block">
                  Seller
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-stone-400 font-medium truncate">
                Listing workspace & order management desk
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 shrink-0">
            {/* Desktop Navigation Tabs */}
            <div className="hidden lg:flex bg-stone-100 p-1 rounded-xl gap-1">
              {tabItems.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                      isActive ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-600' : 'text-stone-400'}`} />
                    <span>{tab.label}</span>
                    {tab.badge !== undefined && (
                      <span className="px-1.5 py-0.2 bg-amber-500 text-white text-[9px] font-mono font-bold rounded-full">
                        {tab.badge}
                      </span>
                    )}
                    {tab.count !== undefined && (
                      <span className="text-[10px] text-stone-400 font-mono">({tab.count})</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Seller Notification Bell Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="p-2 sm:p-2.5 bg-stone-100 hover:bg-stone-200/80 rounded-xl text-stone-700 transition-all relative cursor-pointer flex items-center justify-center active:scale-95"
                title="Seller Notifications"
              >
                <Bell className="w-4 h-4 text-stone-700" />
                {notifications.some(n => !n.read) && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-black rounded-full flex items-center justify-center animate-bounce shadow-xs">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>

              {/* Seller Notifications Dropdown Panel */}
              <AnimatePresence>
                {isNotificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    className="absolute right-0 mt-2 w-[calc(100vw-32px)] sm:w-96 max-w-sm bg-white border border-stone-200 rounded-2xl sm:rounded-3xl shadow-2xl z-50 overflow-hidden"
                  >
                    {/* Header */}
                    <div className="p-3.5 sm:p-4 bg-gradient-to-r from-stone-900 via-indigo-950 to-stone-900 text-white flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Megaphone className="w-4 h-4 text-indigo-400" />
                        <h4 className="font-sans font-extrabold text-xs uppercase tracking-wider text-white">
                          Seller Notifications
                        </h4>
                        <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 text-[10px] font-mono font-bold rounded-full">
                          {notifications.filter(n => !n.read).length} Unread
                        </span>
                      </div>
                      <button
                        onClick={() => setIsNotificationsOpen(false)}
                        className="p-1 text-stone-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Action toolbar */}
                    {notifications.length > 0 && (
                      <div className="px-3.5 sm:px-4 py-2 bg-stone-50 border-b border-stone-100 flex items-center justify-between text-[11px]">
                        <span className="text-stone-400 font-semibold">{notifications.length} Total Alerts</span>
                        <button
                          onClick={markAllNotificationsAsRead}
                          className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark all as read
                        </button>
                      </div>
                    )}

                    {/* List */}
                    <div className="max-h-72 sm:max-h-80 overflow-y-auto divide-y divide-stone-100">
                      {notifications.length === 0 ? (
                        <div className="p-6 sm:p-8 text-center text-stone-400 text-xs flex flex-col items-center justify-center gap-2">
                          <Bell className="w-8 h-8 text-stone-200 stroke-1" />
                          <p className="font-bold text-stone-500">No seller notifications yet.</p>
                          <p className="text-[10px] text-stone-400">Admin notices & order alerts will appear here in real time.</p>
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            onClick={() => markNotificationRead(notif.id)}
                            className={`p-3.5 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                              !notif.read ? 'bg-indigo-50/40 hover:bg-indigo-50/70' : 'hover:bg-stone-50'
                            }`}
                          >
                            <div className="space-y-1 flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                  notif.type === 'broadcast' ? 'bg-purple-100 text-purple-800' : 'bg-emerald-100 text-emerald-800'
                                }`}>
                                  {notif.type === 'broadcast' ? 'Admin Notice' : 'Order Alert'}
                                </span>
                                <span className="text-[9px] font-mono font-bold text-stone-400">
                                  {notif.createdAt ? new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : notif.date}
                                </span>
                              </div>
                              <h5 className="text-xs font-bold text-stone-900 truncate">{notif.title || 'Notification'}</h5>
                              <p className="text-[11px] text-stone-600 font-medium leading-normal break-words">
                                {notif.text}
                              </p>
                            </div>

                            <button
                              onClick={(e) => deleteNotification(notif.id, e)}
                              className="text-stone-300 hover:text-rose-600 p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 mt-0.5"
                              title="Dismiss"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet Horizontal Scrollable Navigation Tabs Bar */}
        <div className="lg:hidden px-3.5 pb-2.5 pt-0.5 overflow-x-auto scrollbar-none flex gap-2 items-center">
          {tabItems.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 border cursor-pointer ${
                  isActive
                    ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                    : 'bg-stone-100 text-stone-600 border-stone-200/60 hover:bg-stone-200/70'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-300' : 'text-stone-500'}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className="px-1.5 py-0.2 bg-amber-500 text-white text-[9px] font-mono font-bold rounded-full">
                    {tab.badge}
                  </span>
                )}
                {tab.count !== undefined && (
                  <span className={`text-[10px] font-mono ${isActive ? 'text-stone-300' : 'text-stone-400'}`}>
                    ({tab.count})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* OVERVIEW DASHBOARD PANEL */}
      {activeTab === 'seller-dashboard' && (
        <main className="p-3.5 sm:p-6 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
          {/* Orders Financial Summary Cards */}
          <div className="space-y-2.5 sm:space-y-3">
            <div className="flex items-center justify-between px-0.5">
              <h3 className="font-sans font-bold text-stone-900 text-xs uppercase tracking-wider">
                Financial Summary
              </h3>
              <span className="text-[10px] bg-stone-100 text-stone-600 font-semibold px-2 py-0.5 rounded-full">
                Live Stats
              </span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {/* Total Revenue Card */}
              <div 
                onClick={() => setActiveTab('seller-sales')}
                className="p-4 sm:p-5 bg-gradient-to-br from-indigo-900 via-slate-900 to-stone-900 text-white border border-indigo-950 rounded-2xl flex items-center justify-between shadow-md relative overflow-hidden group cursor-pointer hover:shadow-lg transition-all"
              >
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full blur-xl group-hover:scale-125 transition-transform duration-500" />
                <div className="flex items-center gap-3.5 relative z-10">
                  <div className="p-2.5 sm:p-3 bg-white/10 text-indigo-200 rounded-xl shrink-0">
                    <IndianRupee className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                  </div>
                  <div>
                    <p className="text-[10px] text-indigo-200 font-bold uppercase tracking-wider">Total Revenue</p>
                    <h3 className="font-sans font-black text-xl sm:text-2xl font-mono mt-0.5">
                      ₹{totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h3>
                  </div>
                </div>
                <div className="p-1.5 bg-white/10 rounded-lg text-[9px] font-mono font-semibold tracking-wider uppercase relative z-10 text-indigo-300">
                  Revenue
                </div>
              </div>

              {/* Total Orders Volume */}
              <div 
                onClick={() => setActiveTab('seller-sales')}
                className="p-4 sm:p-5 bg-white border border-stone-150 hover:border-amber-300 rounded-2xl flex items-center justify-between shadow-2xs relative overflow-hidden cursor-pointer transition-all hover:shadow-xs group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="p-2.5 sm:p-3 bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white rounded-xl shrink-0 transition-colors">
                    <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                  </div>
                  <div>
                    <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Total Orders</p>
                    <h3 className="font-sans font-black text-xl sm:text-2xl text-stone-900 font-mono mt-0.5">
                      {totalOrdersCount}
                    </h3>
                  </div>
                </div>
                <div className="p-1.5 bg-stone-100 rounded-lg text-[9px] font-mono font-semibold tracking-wider uppercase text-stone-500">
                  Volume
                </div>
              </div>

              {/* Average Order Value */}
              <div 
                onClick={() => setActiveTab('seller-sales')}
                className="p-4 sm:p-5 bg-white border border-stone-150 hover:border-emerald-300 rounded-2xl flex items-center justify-between shadow-2xs relative overflow-hidden sm:col-span-2 lg:col-span-1 cursor-pointer transition-all hover:shadow-xs group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="p-2.5 sm:p-3 bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white rounded-xl shrink-0 transition-colors">
                    <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                  </div>
                  <div>
                    <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Average Order Value</p>
                    <h3 className="font-sans font-black text-xl sm:text-2xl text-stone-900 font-mono mt-0.5">
                      ₹{averageOrderValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h3>
                  </div>
                </div>
                <div className="p-1.5 bg-stone-100 rounded-lg text-[9px] font-mono font-semibold tracking-wider uppercase text-stone-500">
                  AOV
                </div>
              </div>
            </div>
          </div>

          {/* Quick Metrics & Action Cards Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div 
              onClick={() => setActiveTab('seller-products')}
              className="p-4 sm:p-5 bg-white border border-stone-150 hover:border-indigo-300 rounded-2xl flex flex-col justify-between shadow-2xs cursor-pointer transition-all hover:shadow-xs group"
            >
              <div className="flex items-center justify-between">
                <div className="p-2.5 sm:p-3 bg-pink-50 text-pink-600 group-hover:bg-pink-600 group-hover:text-white rounded-xl w-fit transition-colors">
                  <Package className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-stone-300 group-hover:text-indigo-600 transition-colors" />
              </div>
              <div className="mt-3">
                <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Product Listings</p>
                <h3 className="font-sans font-black text-lg sm:text-2xl text-stone-900 font-mono mt-0.5">
                  {totalProducts} <span className="text-xs font-sans text-stone-500 font-normal">items</span>
                </h3>
              </div>
            </div>

            <div 
              onClick={() => setActiveTab('seller-orders')}
              className="p-4 sm:p-5 bg-white border border-stone-150 hover:border-amber-300 rounded-2xl flex flex-col justify-between shadow-2xs cursor-pointer transition-all hover:shadow-xs group"
            >
              <div className="flex items-center justify-between">
                <div className="p-2.5 sm:p-3 bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white rounded-xl w-fit transition-colors">
                  <Clock className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-stone-300 group-hover:text-amber-600 transition-colors" />
              </div>
              <div className="mt-3">
                <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Pending Orders</p>
                <h3 className="font-sans font-black text-lg sm:text-2xl text-stone-900 font-mono mt-0.5">
                  {pendingOrders} <span className="text-xs font-sans text-stone-500 font-normal">orders</span>
                </h3>
              </div>
            </div>

            <div 
              onClick={() => setActiveTab('seller-products')}
              className="p-4 sm:p-5 bg-white border border-stone-150 hover:border-rose-300 rounded-2xl flex flex-col justify-between shadow-2xs cursor-pointer transition-all hover:shadow-xs group"
            >
              <div className="flex items-center justify-between">
                <div className="p-2.5 sm:p-3 bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white rounded-xl w-fit transition-colors">
                  <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-stone-300 group-hover:text-rose-600 transition-colors" />
              </div>
              <div className="mt-3">
                <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Low / Out of Stock</p>
                <h3 className="font-sans font-black text-lg sm:text-2xl text-stone-900 font-mono mt-0.5">
                  {products.filter(p => p.stock < 5).length} <span className="text-xs font-sans text-stone-500 font-normal">items</span>
                </h3>
              </div>
            </div>

            <div 
              onClick={() => setActiveTab('seller-feedback')}
              className="p-4 sm:p-5 bg-white border border-stone-150 hover:border-emerald-300 rounded-2xl flex flex-col justify-between shadow-2xs cursor-pointer transition-all hover:shadow-xs group"
            >
              <div className="flex items-center justify-between">
                <div className="p-2.5 sm:p-3 bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white rounded-xl w-fit transition-colors">
                  <Star className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-stone-300 group-hover:text-emerald-600 transition-colors" />
              </div>
              <div className="mt-3">
                <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Customer Feedback</p>
                <h3 className="font-sans font-black text-lg sm:text-2xl text-stone-900 font-mono mt-0.5">
                  {reviews.length} <span className="text-xs font-sans text-stone-500 font-normal">reviews</span>
                </h3>
              </div>
            </div>
          </div>

          {/* Store Overview Catalog & Inventory Summary */}
          <div className="bg-white border border-stone-150 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-stone-100">
              <div>
                <h3 className="font-sans font-bold text-stone-900 text-sm">Inventory & Catalog Summary</h3>
                <p className="text-[10px] text-stone-400 font-medium">Boutique inventory levels across all categories</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('seller-sales')}
                  className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs active:scale-95 cursor-pointer"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>View Recent Sales</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setActiveTab('seller-products')}
                  className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs active:scale-95 cursor-pointer"
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>Product Listings</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Category Breakdown Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: 'Clothing', count: products.filter(p => p.category === 'Clothing').length, color: 'bg-indigo-50 border-indigo-100 text-indigo-700' },
                { label: 'Luxury Gifts', count: products.filter(p => p.category === 'Gifts').length, color: 'bg-pink-50 border-pink-100 text-pink-700' },
                { label: 'Bouquets', count: products.filter(p => p.category === 'Bouquets').length, color: 'bg-emerald-50 border-emerald-100 text-emerald-700' },
                { label: 'Aesthetic Decor', count: products.filter(p => p.category === 'Aesthetic').length, color: 'bg-amber-50 border-amber-100 text-amber-700' },
              ].map((item, idx) => (
                <div key={idx} className={`p-3 rounded-xl border ${item.color} space-y-0.5`}>
                  <p className="text-[10px] font-bold uppercase tracking-wider opacity-80">{item.label}</p>
                  <p className="text-base font-black font-mono">{item.count} items</p>
                </div>
              ))}
            </div>

            {/* Stock Status Health bar */}
            <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-150 space-y-2">
              <div className="flex justify-between text-xs font-bold text-stone-700">
                <span>Stock Distribution</span>
                <span className="font-mono text-[11px] text-stone-500">
                  {products.filter(p => p.stock > 0).length} in stock • {products.filter(p => p.stock === 0).length} out of stock
                </span>
              </div>
              <div className="h-2 bg-stone-200 rounded-full overflow-hidden flex">
                <div 
                  className="h-full bg-emerald-500 transition-all" 
                  style={{ width: `${products.length > 0 ? (products.filter(p => p.stock >= 5).length / products.length) * 100 : 100}%` }} 
                  title="Healthy Stock"
                />
                <div 
                  className="h-full bg-amber-400 transition-all" 
                  style={{ width: `${products.length > 0 ? (products.filter(p => p.stock > 0 && p.stock < 5).length / products.length) * 100 : 0}%` }} 
                  title="Low Stock"
                />
                <div 
                  className="h-full bg-rose-500 transition-all" 
                  style={{ width: `${products.length > 0 ? (products.filter(p => p.stock === 0).length / products.length) * 100 : 0}%` }} 
                  title="Out of Stock"
                />
              </div>
              <div className="flex gap-4 text-[10px] font-semibold text-stone-500 pt-1">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Healthy ({products.filter(p => p.stock >= 5).length})</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400" /> Low Stock ({products.filter(p => p.stock > 0 && p.stock < 5).length})</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500" /> Out of Stock ({products.filter(p => p.stock === 0).length})</span>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* DEDICATED RECENT SALES PAGE (DELIVERED SALES) */}
      {activeTab === 'seller-sales' && (
        <main className="p-3.5 sm:p-6 space-y-4 sm:space-y-6 max-w-7xl mx-auto text-left">
          {/* Search & Top Action Bar */}
          <div className="bg-white border border-stone-150 rounded-2xl p-3 sm:p-4 shadow-2xs space-y-3">
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              {/* Search input */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search delivered sales by Order ID, Customer Name, Product, Phone, or City..."
                  value={salesSearchQuery}
                  onChange={(e) => setSalesSearchQuery(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-8.5 pr-8 py-2 text-xs font-medium focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
                {salesSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setSalesSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Delivered Sales Count Badge & Expand Toggle */}
              <div className="flex items-center justify-between md:justify-end gap-2 shrink-0">
                <span className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold rounded-xl flex items-center gap-1.5 shadow-2xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Delivered Sales ({deliveredOrders.length})</span>
                </span>

                {filteredSales.length > 0 && (
                  <div className="flex items-center gap-1.5 border-l border-stone-200 pl-2">
                    <button
                      type="button"
                      onClick={() => toggleAllSales(true)}
                      className="px-2.5 py-1.5 text-[11px] font-bold text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors cursor-pointer"
                    >
                      Expand All
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleAllSales(false)}
                      className="px-2.5 py-1.5 text-[11px] font-bold text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors cursor-pointer"
                    >
                      Collapse All
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sales Transaction Cards */}
          {filteredSales.length === 0 ? (
            <div className="bg-white border border-stone-150 rounded-2xl p-10 text-center space-y-3 shadow-2xs">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
                <Receipt className="w-6 h-6 stroke-1" />
              </div>
              <h4 className="font-sans font-bold text-stone-800 text-base">No Delivered Sales Found</h4>
              <p className="text-xs text-stone-400 max-w-sm mx-auto">
                {salesSearchQuery
                  ? 'No delivered sales match your current search query.'
                  : 'Orders marked as "Delivered" in the Orders fulfillment desk will appear here.'}
              </p>
              {salesSearchQuery && (
                <button
                  type="button"
                  onClick={() => setSalesSearchQuery('')}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredSales.map((order) => {
                const isExpanded = !!expandedSaleIds[order.id];
                const customerDisplayName = order.customerName || order.shippingDetails?.name || 'Customer';
                const firstItem = order.productList[0];

                return (
                  <div
                    key={order.id}
                    className={`bg-white border transition-all rounded-2xl shadow-2xs overflow-hidden ${
                      isExpanded 
                        ? 'border-indigo-200 ring-2 ring-indigo-50/50 shadow-xs' 
                        : 'border-stone-150 hover:border-stone-300 hover:shadow-xs'
                    }`}
                  >
                    {/* Compact Clickable Summary Header Row */}
                    <div
                      onClick={() => toggleSaleExpanded(order.id)}
                      className="p-3.5 sm:p-4 cursor-pointer select-none transition-colors hover:bg-stone-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      {/* Left: ID, Status, Customer, Product Name & Time */}
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                          {/* Row 1: ID, DELIVERED badge, Customer Name */}
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-black text-indigo-600 text-xs bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">
                              {order.id}
                            </span>
                            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-emerald-100 text-emerald-800 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Delivered
                            </span>
                            <span className="font-sans font-bold text-stone-900 text-xs sm:text-sm truncate">
                              {customerDisplayName}
                            </span>
                          </div>

                          {/* Row 2: Prominent Product Name & Thumbnail */}
                          <div className="flex items-center gap-2 min-w-0">
                            {firstItem?.mediaUrl ? (
                              <img
                                src={firstItem.mediaUrl}
                                alt={firstItem.title}
                                className="w-6 h-6 rounded-md object-cover bg-stone-100 shrink-0 border border-stone-200"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <Package className="w-4 h-4 text-stone-400 shrink-0" />
                            )}
                            <p 
                              className="text-xs font-bold text-stone-800 truncate" 
                              title={order.productList.map(i => `${i.title} (Qty: ${i.quantity})`).join(', ')}
                            >
                              {order.productList.map(i => `${i.title}${i.quantity > 1 ? ` × ${i.quantity}` : ''}`).join(', ')}
                            </p>
                          </div>
                          
                          {/* Row 3: Date & Time */}
                          <div className="flex items-center gap-2 text-[11px] text-stone-400 font-mono">
                            <span>
                              {new Date(order.timestamp).toLocaleString('en-IN', {
                                dateStyle: 'medium',
                                timeStyle: 'short'
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Quantity, Price & Expand Button */}
                      <div className="flex items-center justify-between sm:justify-end gap-3.5 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-stone-100">
                        <div className="text-left sm:text-right">
                          <span className="text-[10px] font-mono text-stone-400 block">
                            {order.productList.length} {order.productList.length === 1 ? 'item' : 'items'}
                          </span>
                          <span className="font-sans font-black text-stone-900 font-mono text-sm sm:text-base">
                            ₹{order.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrderForInvoice(order);
                            }}
                            className="p-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl transition-all cursor-pointer"
                            title="Print Receipt / Invoice"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>

                          <div className={`p-2 rounded-xl flex items-center justify-center transition-all ${
                            isExpanded ? 'bg-indigo-600 text-white' : 'bg-stone-100 text-stone-500 group-hover:bg-stone-200'
                          }`}>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Detailed Accordion Section (Visible on Click) */}
                    {isExpanded && (
                      <div className="p-4 sm:p-5 pt-0 space-y-4 border-t border-stone-100 bg-stone-50/40">
                        {/* Customer & Shipping Summary */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-3">
                          <div className="bg-white p-3.5 rounded-xl border border-stone-200/80 space-y-1 shadow-2xs">
                            <span className="text-[9px] font-bold text-stone-400 uppercase tracking-wider">Customer Information</span>
                            <p className="font-bold text-stone-900 text-xs">{customerDisplayName}</p>
                            <p className="text-stone-500 font-mono text-[11px]">{order.customerEmail || 'No email provided'}</p>
                            {order.shippingDetails?.phone && (
                              <p className="text-stone-600 font-mono text-[11px]">📞 {order.shippingDetails.phone}</p>
                            )}
                          </div>

                          <div className="bg-white p-3.5 rounded-xl border border-stone-200/80 space-y-1 shadow-2xs">
                            <span className="text-[9px] font-bold text-stone-400 uppercase tracking-wider">Delivery & Payment</span>
                            <p className="text-stone-700 text-[11px] leading-relaxed">
                              {order.shippingDetails?.address ? `${order.shippingDetails.address}, ${order.shippingDetails.city} - ${order.shippingDetails.zipCode}` : 'Standard Delivery'}
                            </p>
                            <div className="flex items-center gap-2 pt-0.5">
                              <span className="text-[10px] font-semibold text-stone-500">Payment Status:</span>
                              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded font-mono bg-emerald-50 text-emerald-700">
                                {order.paymentStatus || 'Paid'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Purchased Items List */}
                        <div className="space-y-2">
                          <span className="text-[9px] font-bold text-stone-400 uppercase tracking-wider block">
                            Purchased Products ({order.productList.length})
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {order.productList.map((item, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-stone-200/80 shadow-2xs"
                              >
                                <img
                                  src={item.mediaUrl || 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&auto=format'}
                                  alt={item.title}
                                  className="w-12 h-12 rounded-lg object-cover bg-stone-200 shrink-0"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="font-bold text-stone-900 text-xs truncate" title={item.title}>
                                    {item.title}
                                  </p>
                                  <div className="flex items-center gap-2 text-[10px] text-stone-500 font-mono mt-0.5">
                                    <span>Qty: {item.quantity}</span>
                                    <span>•</span>
                                    <span>₹{item.price.toFixed(2)}</span>
                                    {item.selectedSize && <span>• Sz: {item.selectedSize}</span>}
                                    {item.selectedColor && <span>• {item.selectedColor}</span>}
                                  </div>
                                  {item.giftNote && (
                                    <p className="text-[10px] text-pink-700 font-medium italic truncate mt-0.5">
                                      🎁 Note: "{item.giftNote}"
                                    </p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Bottom Actions Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-200/70">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedOrderForInvoice(order)}
                              className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>Print Receipt / Tax Invoice</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOrderSearchQuery(order.id);
                                setActiveTab('seller-orders');
                              }}
                              className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Manage in Orders Desk</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleSaleExpanded(order.id)}
                            className="text-xs text-stone-500 hover:text-stone-800 font-medium flex items-center gap-1 cursor-pointer py-1 px-2"
                          >
                            <span>Close Details</span>
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Live Stream Realtime Footer */}
          <div className="bg-emerald-50/60 border border-emerald-100/70 rounded-2xl p-4 text-center space-y-1">
            <h4 className="font-bold text-xs text-emerald-900 flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified Delivered Sales
            </h4>
            <p className="text-[11px] text-emerald-700 font-medium">
              Only completed and successfully delivered customer orders are archived in Recent Sales.
            </p>
          </div>
        </main>
      )}

      {/* DEDICATED PRODUCT LISTINGS PANEL */}
      {activeTab === 'seller-products' && selectedProductDetails && (
        <main className="p-3.5 sm:p-6 space-y-4 sm:space-y-6 max-w-5xl mx-auto text-left animate-in fade-in zoom-in-95 duration-200">
          <button
            onClick={() => setSelectedProductDetails(null)}
            className="inline-flex items-center gap-2 text-stone-500 hover:text-stone-900 bg-white border border-stone-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Listings
          </button>
          
          <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-2xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0 md:gap-8 p-4 sm:p-8">
              {/* Left Column: Image */}
              <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-stone-50 border border-stone-100">
                <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5 z-10">
                  <span className="bg-stone-900 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-md shadow-xs">
                    {selectedProductDetails.category}
                  </span>
                  {selectedProductDetails.isHighlighted && (
                    <span className="bg-amber-500 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-md shadow-xs flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Highlighted
                    </span>
                  )}
                </div>
                <span className={`absolute top-3 right-3 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-md z-10 shadow-xs ${
                  selectedProductDetails.stock <= 0 ? 'bg-rose-500' : selectedProductDetails.stock < 5 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}>
                  {selectedProductDetails.stock <= 0 ? 'Out of Stock' : `${selectedProductDetails.stock} IN STOCK`}
                </span>
                
                <img 
                  src={selectedProductDetails.mediaUrls?.[0] || 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&auto=format'} 
                  alt={selectedProductDetails.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Right Column: Details */}
              <div className="flex flex-col mt-6 md:mt-0">
                <div className="border-b border-stone-100 pb-5 mb-5">
                  <div className="flex justify-between items-start gap-4 mb-2">
                    <h1 className="font-sans font-extrabold text-stone-900 text-2xl sm:text-3xl leading-tight">
                      {selectedProductDetails.title}
                    </h1>
                    <span className="text-xs text-stone-400 font-mono bg-stone-50 px-2 py-1 rounded-md border border-stone-100">
                      #{selectedProductDetails.id.slice(0, 8)}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-sans font-black text-stone-900 text-3xl">
                      ₹{selectedProductDetails.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                    {selectedProductDetails.originalPrice && (
                      <span className="text-sm text-stone-400 font-medium line-through">
                        ₹{selectedProductDetails.originalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-sm text-stone-500 leading-relaxed mb-6">
                  {selectedProductDetails.description || 'No description provided for this product.'}
                </p>

                {/* Variants Section */}
                <div className="space-y-4 mb-8">
                  {selectedProductDetails.variants?.sizes && selectedProductDetails.variants.sizes.length > 0 && (
                    <div>
                      <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-2">Sizes</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProductDetails.variants.sizes.map(sz => (
                          <span key={sz} className="px-3 py-1 bg-stone-50 text-stone-700 text-xs font-bold rounded-lg border border-stone-200">
                            {sz}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedProductDetails.variants?.colors && selectedProductDetails.variants.colors.length > 0 && (
                    <div>
                      <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-2">Color Options</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProductDetails.variants.colors.map(col => (
                          <span key={col} className="px-3 py-1 bg-stone-50 text-stone-700 text-xs font-bold rounded-lg border border-stone-200">
                            {col}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedProductDetails.variants?.hasPersonalizedNote && (
                    <div>
                      <span className="px-2 py-1 bg-pink-50 text-pink-700 text-[10px] font-bold uppercase tracking-wider rounded-md border border-pink-100 flex items-center gap-1 w-fit">
                        <Gift className="w-3 h-3" /> Includes Gift Note
                      </span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-auto flex flex-col sm:flex-row gap-2.5">
                  <button className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all shadow-xs flex items-center justify-center gap-2">
                    <Edit3 className="w-4 h-4" /> Edit Listing
                  </button>
                  <button
                    onClick={async () => {
                      const newStatus = !selectedProductDetails.isHighlighted;
                      try {
                        await setDoc(doc(db, 'products', selectedProductDetails.id), { isHighlighted: newStatus }, { merge: true });
                        const updated = { ...selectedProductDetails, isHighlighted: newStatus };
                        setSelectedProductDetails(updated);
                        setProducts(prev => prev.map(p => p.id === updated.id ? updated : p));
                        showToast(`Product ${newStatus ? 'added to' : 'removed from'} highlights.`, 'success');
                      } catch (err: any) {
                        showToast(`Failed to update highlight: ${err.message}`, 'error');
                      }
                    }}
                    className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all shadow-xs flex items-center justify-center gap-2 border ${
                      selectedProductDetails.isHighlighted 
                        ? 'bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100'
                        : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" /> 
                    {selectedProductDetails.isHighlighted ? 'Highlighted Deal' : 'Highlight Deal'}
                  </button>
                  <button
                    onClick={() => {
                      showConfirm(
                        `Are you sure you want to remove "${selectedProductDetails.title}" from products in Firestore?`,
                        async () => {
                          try {
                            await deleteDoc(doc(db, 'products', selectedProductDetails.id));
                            setProducts(prev => prev.filter(item => item.id !== selectedProductDetails.id));
                            setSelectedProductDetails(null);
                            showToast(`"${selectedProductDetails.title}" deleted successfully from Firestore.`, 'success');
                          } catch (err: any) {
                            console.error("Error deleting product:", err);
                            showToast(`Error deleting product: ${err.message}`, 'error');
                          }
                        }
                      );
                    }}
                    className="py-3 px-6 bg-white hover:bg-rose-50 border border-stone-200 hover:border-rose-200 text-rose-500 rounded-xl text-sm font-bold transition-all shadow-xs flex items-center justify-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {activeTab === 'seller-products' && !selectedProductDetails && (
        <main className="p-3.5 sm:p-6 space-y-4 sm:space-y-6 max-w-7xl mx-auto text-left">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-stone-150 rounded-2xl p-4 sm:p-5 shadow-2xs">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-sans font-black text-stone-900 text-base sm:text-xl tracking-tight">
                  Product Listings
                </h3>
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs font-bold font-mono rounded-full">
                  {products.length} {products.length === 1 ? 'Item' : 'Items'}
                </span>
              </div>
              <p className="text-xs text-stone-400 font-medium mt-0.5">
                Manage boutique catalog, inventory stock levels, variants, and pricing
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('seller-upload')}
                className="w-full sm:w-auto px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer active:scale-95"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create New Listing</span>
              </button>
            </div>
          </div>

          {/* Search, Category Filter & View Mode Toolbar */}
          <div className="bg-white border border-stone-150 rounded-2xl p-3 sm:p-4 shadow-2xs space-y-2.5 sm:space-y-3">
            <div className="flex flex-col md:flex-row gap-2.5 sm:gap-3 items-stretch md:items-center justify-between">
              {/* Search input + View Switcher */}
              <div className="flex items-center gap-2 flex-1">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search catalog by name, category, or ID..."
                    value={listingSearchQuery}
                    onChange={(e) => setListingSearchQuery(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-8.5 pr-8 py-1.5 sm:py-2 text-xs font-medium focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                  {listingSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setListingSearchQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* View Mode Toggle (Grid vs Compact List) */}
                <div className="flex items-center bg-stone-100 p-0.5 rounded-xl border border-stone-200/70 shrink-0">
                  <button
                    type="button"
                    onClick={() => setListingViewMode('grid')}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                      listingViewMode === 'grid'
                        ? 'bg-white text-indigo-600 shadow-2xs font-bold'
                        : 'text-stone-400 hover:text-stone-700'
                    }`}
                    title="2-Column Grid View"
                  >
                    <Grid className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setListingViewMode('list')}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                      listingViewMode === 'list'
                        ? 'bg-white text-indigo-600 shadow-2xs font-bold'
                        : 'text-stone-400 hover:text-stone-700'
                    }`}
                    title="Compact List View"
                  >
                    <List className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>

              {/* Category Pills */}
              <div className="flex gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
                {[
                  { id: 'All', label: 'All', count: products.length },
                  { id: 'Clothing', label: 'Clothing', count: products.filter(p => p.category === 'Clothing').length },
                  { id: 'Gifts', label: 'Luxury Gifts', count: products.filter(p => p.category === 'Gifts').length },
                  { id: 'Bouquets', label: 'Bouquets', count: products.filter(p => p.category === 'Bouquets').length },
                  { id: 'Aesthetic', label: 'Aesthetic Decor', count: products.filter(p => p.category === 'Aesthetic').length },
                ].map(cat => {
                  const isSelected = selectedListingCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedListingCategory(cat.id)}
                      className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all border cursor-pointer shrink-0 flex items-center gap-1 sm:gap-1.5 ${
                        isSelected
                          ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                          : 'bg-stone-50 text-stone-600 border-stone-200/80 hover:bg-stone-100'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className={`text-[9px] sm:text-[10px] font-mono ${isSelected ? 'text-stone-300' : 'text-stone-400'}`}>
                        ({cat.count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Product Listings Display (Grid or List) */}
          {isLoadingProducts ? (
            listingViewMode === 'list' ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={`skel-list-${i}`} className="bg-white border border-stone-150 rounded-xl p-2 sm:p-3 shadow-2xs flex items-center justify-between gap-2.5 sm:gap-4 animate-pulse">
                    <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
                      <div className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-lg sm:rounded-xl overflow-hidden bg-stone-200 shrink-0"></div>
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="h-4 bg-stone-200 rounded w-1/2"></div>
                        <div className="h-3 bg-stone-200 rounded w-1/4"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3.5">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={`skel-grid-${i}`} className="bg-white border border-stone-150 rounded-xl sm:rounded-2xl overflow-hidden shadow-2xs animate-pulse flex flex-col">
                    <div className="relative aspect-square sm:aspect-4/3 bg-stone-200"></div>
                    <div className="p-2 sm:p-3 space-y-2">
                      <div className="h-4 bg-stone-200 rounded w-3/4"></div>
                      <div className="h-3 bg-stone-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white border border-stone-150 rounded-2xl p-8 sm:p-10 text-center space-y-3 shadow-2xs">
              <div className="w-12 h-12 bg-stone-100 text-stone-400 rounded-2xl flex items-center justify-center mx-auto">
                <Package className="w-6 h-6 stroke-1" />
              </div>
              <div>
                <h4 className="font-sans font-bold text-stone-800 text-sm">
                  {products.length === 0 ? 'No products listed yet' : 'No matching listings found'}
                </h4>
                <p className="text-xs text-stone-400 font-medium mt-1 max-w-sm mx-auto">
                  {products.length === 0
                    ? 'Start building your boutique catalog by uploading your first apparel, bouquet, or luxury gift item.'
                    : `No items matched "${listingSearchQuery}". Try clearing search filters.`}
                </p>
              </div>
              {products.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setActiveTab('seller-upload')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Create First Product</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setListingSearchQuery('');
                    setSelectedListingCategory('All');
                  }}
                  className="px-3.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          ) : listingViewMode === 'list' ? (
            /* COMPACT LIST VIEW MODE: 8-10 items fit per screen */
            <div className="space-y-2">
              {filteredProducts.map((p) => {
                const isOutOfStock = p.stock <= 0;
                const isLowStock = p.stock > 0 && p.stock < 5;
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      setSelectedProductDetails(p);
                      setTimeout(() => {
                        document.getElementById('seller-scroll-container')?.scrollTo({ top: 0, behavior: 'smooth' });
                      }, 10);
                    }}
                    className="bg-white border border-stone-150 hover:border-stone-300 rounded-xl p-2 sm:p-3 shadow-2xs hover:shadow-xs transition-all flex items-center justify-between gap-2.5 sm:gap-4 group cursor-pointer"
                  >
                    {/* Left: Thumbnail & Main Info */}
                    <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
                      <div className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-lg sm:rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200/60">
                        <img
                          src={p.mediaUrls[0] || 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&auto=format'}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          referrerPolicy="no-referrer"
                        />
                        {p.mediaUrls.length > 1 && (
                          <span className="absolute bottom-0.5 right-0.5 px-1 bg-black/70 text-white text-[8px] font-mono font-bold rounded">
                            +{p.mediaUrls.length - 1}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="font-sans font-bold text-stone-900 text-xs sm:text-sm truncate max-w-[150px] sm:max-w-xs" title={p.title}>
                            {p.title}
                          </h4>
                          <span className="px-1.5 py-0.2 bg-stone-100 text-stone-600 text-[9px] font-bold rounded uppercase">
                            {p.category}
                          </span>
                          {p.isHighlighted && (
                            <span className="px-1.5 py-0.2 bg-amber-50 text-amber-600 border border-amber-200/50 text-[9px] font-bold rounded uppercase flex items-center gap-0.5">
                              <Sparkles className="w-2.5 h-2.5" /> Highlighted
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-[10px] text-stone-400">
                          <span className="font-mono truncate hidden xs:inline">ID: {p.id.slice(0, 10)}...</span>
                          <span className={`px-1.5 py-0.2 text-[9px] font-bold font-mono rounded uppercase ${
                            isOutOfStock
                              ? 'bg-rose-100 text-rose-700'
                              : isLowStock
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {isOutOfStock ? 'Out of Stock' : `${p.stock} in Stock`}
                          </span>
                        </div>

                        {/* Variants summary */}
                        {(p.variants?.sizes?.length || p.variants?.colors?.length || p.variants?.hasPersonalizedNote) ? (
                          <div className="hidden sm:flex flex-wrap gap-1 items-center text-[9px] text-stone-500">
                            {p.variants?.sizes && p.variants.sizes.length > 0 && (
                              <span className="bg-stone-50 px-1 py-0.2 rounded border border-stone-100">
                                {p.variants.sizes.join(', ')}
                              </span>
                            )}
                            {p.variants?.colors && p.variants.colors.length > 0 && (
                              <span className="bg-stone-50 px-1 py-0.2 rounded border border-stone-100">
                                {p.variants.colors.join(', ')}
                              </span>
                            )}
                            {p.variants?.hasPersonalizedNote && (
                              <span className="bg-pink-50 text-pink-700 font-bold px-1 py-0.2 rounded">
                                Gift Note
                              </span>
                            )}
                          </div>
                        ) : null}
                      </div>
                    </div>

                    {/* Right: Price & Delete */}
                    <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                      <div className="text-right">
                        <span className="font-sans font-black text-stone-900 font-mono text-xs sm:text-sm">
                          ₹{p.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          showConfirm(
                            `Are you sure you want to remove "${p.title}" from products in Firestore?`,
                            async () => {
                              try {
                                await deleteDoc(doc(db, 'products', p.id));
                                setProducts(prev => prev.filter(item => item.id !== p.id));
                                showToast(`"${p.title}" deleted successfully from Firestore.`, 'success');
                              } catch (err: any) {
                                console.error("Error deleting product:", err);
                                showToast(`Error deleting product: ${err.message}`, 'error');
                              }
                            }
                          );
                        }}
                        className="p-1.5 sm:px-2.5 sm:py-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1"
                        title="Delete product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Add New Listing Quick Row */}
              <div
                onClick={() => setActiveTab('seller-upload')}
                className="border border-dashed border-stone-200 hover:border-indigo-400 bg-stone-50/50 hover:bg-indigo-50/20 rounded-xl p-3 flex items-center justify-center gap-2 transition-all cursor-pointer group text-xs font-bold text-stone-600 hover:text-indigo-600 active:scale-98"
              >
                <Plus className="w-4 h-4 text-indigo-600 stroke-[2.5]" />
                <span>Create New Product Listing</span>
              </div>
            </div>
          ) : (
            /* COMPACT 2-COLUMN GRID VIEW ON MOBILE, 3-5 ON LARGER SCREENS */
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3.5">
              {filteredProducts.map((p) => {
                const isOutOfStock = p.stock <= 0;
                const isLowStock = p.stock > 0 && p.stock < 5;
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      setSelectedProductDetails(p);
                      setTimeout(() => {
                        document.getElementById('seller-scroll-container')?.scrollTo({ top: 0, behavior: 'smooth' });
                      }, 10);
                    }}
                    className="bg-white border border-stone-150 hover:border-stone-300 rounded-xl sm:rounded-2xl overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group cursor-pointer"
                  >
                    <div>
                      {/* Product Thumbnail & Overlay Badges */}
                      <div className="relative aspect-square sm:aspect-4/3 bg-stone-100 overflow-hidden">
                        <img
                          src={p.mediaUrls[0] || 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&auto=format'}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                        {/* Badges on top */}
                        <div className="absolute top-1.5 inset-x-1.5 sm:top-2 sm:inset-x-2 flex items-start justify-between gap-1">
                          <div className="flex flex-col gap-1 items-start">
                            <span className="px-1.5 py-0.5 bg-stone-900/80 backdrop-blur-xs text-white text-[8px] sm:text-[9px] font-bold rounded uppercase tracking-wider">
                              {p.category}
                            </span>
                            {p.isHighlighted && (
                              <span className="px-1.5 py-0.5 bg-amber-500 text-white text-[8px] sm:text-[9px] font-bold rounded uppercase tracking-wider flex items-center gap-1 shadow-xs">
                                <Sparkles className="w-2.5 h-2.5" /> Highlighted
                              </span>
                            )}
                          </div>
                          <span className={`px-1.5 py-0.5 backdrop-blur-xs text-[8px] sm:text-[9px] font-bold font-mono rounded uppercase tracking-wider ${
                            isOutOfStock
                              ? 'bg-rose-600/90 text-white'
                              : isLowStock
                              ? 'bg-amber-500/90 text-white'
                              : 'bg-emerald-600/90 text-white'
                          }`}>
                            {isOutOfStock ? 'Out of Stock' : `${p.stock} in Stock`}
                          </span>
                        </div>

                        {/* Media files indicator */}
                        {p.mediaUrls.length > 1 && (
                          <span className="absolute bottom-1.5 right-1.5 px-1 py-0.5 bg-black/60 backdrop-blur-xs text-white text-[8px] font-mono font-bold rounded">
                            +{p.mediaUrls.length - 1}
                          </span>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-2 sm:p-3 space-y-1 sm:space-y-1.5">
                        <div className="space-y-0.5">
                          <div className="flex items-start justify-between gap-1">
                            <h4 className="font-sans font-bold text-stone-900 text-xs sm:text-sm truncate flex-1 leading-tight" title={p.title}>
                              {p.title}
                            </h4>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-sans font-black text-stone-900 font-mono text-xs sm:text-sm">
                              ₹{p.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                            <span className="text-[9px] font-mono text-stone-400 truncate max-w-[80px]">#{p.id.slice(0, 6)}</span>
                          </div>
                        </div>

                        {p.description && (
                          <p className="hidden sm:block text-[11px] text-stone-500 line-clamp-2 leading-relaxed">
                            {p.description}
                          </p>
                        )}

                        {/* Variants summary */}
                        {(p.variants?.sizes?.length || p.variants?.colors?.length || p.variants?.hasPersonalizedNote) ? (
                          <div className="pt-1 sm:pt-1.5 border-t border-stone-100 flex flex-wrap gap-1 items-center text-[8px] sm:text-[9px]">
                            {p.variants?.sizes && p.variants.sizes.length > 0 && (
                              <span className="px-1 py-0.2 bg-stone-100 text-stone-600 font-medium rounded">
                                {p.variants.sizes.join(', ')}
                              </span>
                            )}
                            {p.variants?.colors && p.variants.colors.length > 0 && (
                              <span className="px-1 py-0.2 bg-stone-100 text-stone-600 font-medium rounded">
                                {p.variants.colors.join(', ')}
                              </span>
                            )}
                            {p.variants?.hasPersonalizedNote && (
                              <span className="px-1 py-0.2 bg-pink-50 text-pink-700 font-bold rounded">
                                Gift Note
                              </span>
                            )}
                          </div>
                        ) : null}
                      </div>
                    </div>

                    {/* Actions Footer */}
                    <div className="p-1.5 sm:p-2.5 bg-stone-50/80 border-t border-stone-100 flex items-center justify-between gap-1">
                      <span className="text-[8px] sm:text-[9px] font-bold text-stone-400 uppercase tracking-wider hidden sm:inline">
                        Live
                      </span>
                      <div className="flex items-center gap-1 ml-auto">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            showConfirm(
                              `Are you sure you want to remove "${p.title}" from products in Firestore?`,
                              async () => {
                                try {
                                  await deleteDoc(doc(db, 'products', p.id));
                                  setProducts(prev => prev.filter(item => item.id !== p.id));
                                  showToast(`"${p.title}" deleted successfully from Firestore.`, 'success');
                                } catch (err: any) {
                                  console.error("Error deleting product:", err);
                                  showToast(`Error deleting product: ${err.message}`, 'error');
                                }
                              }
                            );
                          }}
                          className="px-2 py-1 text-stone-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-md text-[10px] sm:text-xs font-semibold transition-all cursor-pointer flex items-center gap-1"
                          title="Delete product"
                        >
                          <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Add New Listing Quick Card */}
              <div
                onClick={() => setActiveTab('seller-upload')}
                className="border-2 border-dashed border-stone-200 hover:border-indigo-400 bg-stone-50/50 hover:bg-indigo-50/20 rounded-xl sm:rounded-2xl p-3 sm:p-6 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2.5 transition-all cursor-pointer min-h-[140px] sm:min-h-[220px] group active:scale-98"
              >
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-indigo-50 group-hover:bg-indigo-600 text-indigo-600 group-hover:text-white transition-colors flex items-center justify-center shadow-xs">
                  <Plus className="w-4 h-4 sm:w-6 sm:h-6 stroke-[2.5]" />
                </div>
                <div>
                  <h4 className="font-sans font-bold text-stone-800 text-[11px] sm:text-sm">Create Product</h4>
                  <p className="text-[8px] sm:text-[10px] text-stone-400 font-medium hidden sm:block mt-0.5">Upload visual media and publish</p>
                </div>
              </div>
            </div>
          )}
        </main>
      )}

      {/* CREATE PRODUCT FORM PANEL */}
      {activeTab === 'seller-upload' && (
        <main className="p-3.5 sm:p-6 max-w-3xl mx-auto">
          <div className="bg-white border border-stone-150 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xs space-y-5 sm:space-y-6">
            <div className="border-b border-stone-100 pb-3 flex flex-col xs:flex-row xs:items-center justify-between gap-2.5">
              <div>
                <h3 className="font-sans font-bold text-stone-900 text-base sm:text-lg">Boutique Listing Specifications</h3>
                <p className="text-xs text-stone-400 mt-0.5">Upload photos, set pricing, inventory stocks, and bespoke variations.</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('seller-products')}
                className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 self-start xs:self-auto"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Listings</span>
              </button>
            </div>

            <form onSubmit={handleSubmitProduct} className="space-y-4 sm:space-y-5">
              {/* Media selection section with Drag and Drop */}
              <div 
                className="space-y-2.5"
                onDragOver={(e) => e.preventDefault()}
                onDrop={async (e) => {
                  e.preventDefault();
                  const files = e.dataTransfer.files;
                  if (files && files.length > 0) {
                    const file = files[0];
                    const isVid = file.type.startsWith('video/');
                    setIsUploadingMedia(true);
                    setUploadProgress(10);
                    
                    const reader = new FileReader();
                    let progress = 10;
                    const interval = setInterval(() => {
                      progress += 15;
                      if (progress >= 90) {
                        clearInterval(interval);
                      } else {
                        setUploadProgress(progress);
                      }
                    }, 100);

                    reader.onload = async (event) => {
                      clearInterval(interval);
                      setUploadProgress(95);
                      let finalUrl = event.target?.result as string;
                      if (!isVid && finalUrl.startsWith('data:image')) {
                        try {
                          finalUrl = await compressImage(finalUrl);
                        } catch (err) {
                          console.warn("Could not compress image:", err);
                        }
                      }
                      setUploadProgress(100);
                      setTimeout(() => {
                        setMediaFiles(prev => [
                          ...prev,
                          {
                            name: file.name,
                            url: finalUrl,
                            isVideo: isVid
                          }
                        ]);
                        setIsUploadingMedia(false);
                      }, 200);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Product Visual Media (Photos & Videos)
                  </label>
                  <span className="text-[9px] text-stone-400 font-medium">Tap buttons below or drag & drop</span>
                </div>

                <input 
                  type="file"
                  ref={photoInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, false)}
                />
                <input 
                  type="file"
                  ref={videoInputRef}
                  className="hidden"
                  accept="video/*"
                  onChange={(e) => handleFileChange(e, true)}
                />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                  {mediaFiles.map((m, idx) => (
                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shadow-2xs group">
                      <img src={m.url} alt={m.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      {m.isVideo && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white">
                          <Video className="w-6 h-6 stroke-[2.2]" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2 text-white">
                        <span className="text-[8px] font-mono truncate max-w-[80px]">{m.name}</span>
                        <button
                          type="button"
                          onClick={() => removeMedia(idx)}
                          className="p-1.5 bg-red-600/90 hover:bg-red-600 rounded-full text-white self-end transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Add Media button from local Drive/Device */}
                  <div 
                    className="aspect-square bg-stone-50 border border-dashed border-stone-300 hover:border-indigo-400 rounded-xl flex flex-col items-center justify-center p-3 text-stone-500 hover:bg-indigo-50/30 cursor-pointer transition-all gap-1.5 active:scale-95" 
                    onClick={() => photoInputRef.current?.click()}
                  >
                    <UploadCloud className="w-6 h-6 text-indigo-600" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-center">Upload Photo</span>
                  </div>

                  <div 
                    className="aspect-square bg-stone-50 border border-dashed border-stone-300 hover:border-indigo-400 rounded-xl flex flex-col items-center justify-center p-3 text-stone-500 hover:bg-indigo-50/30 cursor-pointer transition-all gap-1.5 active:scale-95" 
                    onClick={() => videoInputRef.current?.click()}
                  >
                    <Video className="w-6 h-6 text-indigo-600" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-center">Upload Video</span>
                  </div>
                </div>

                {isUploadingMedia && (
                  <div className="bg-indigo-50 p-3.5 rounded-xl border border-indigo-100 text-xs text-indigo-700 font-bold space-y-1.5">
                    <div className="flex justify-between">
                      <span>Uploading/Processing product media...</span>
                      <span className="font-mono">{uploadProgress}%</span>
                    </div>
                    <div className="w-full h-1 bg-indigo-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-600 transition-all" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  </div>
                )}
              </div>

              {/* Title and Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Handcrafted Cotton Shirt"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none focus:border-indigo-400"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none focus:border-indigo-400"
                  >
                    <option value="Clothing">Clothing</option>
                    <option value="Gifts">Luxury Gifts</option>
                    <option value="Bouquets">Bouquets</option>
                    <option value="Aesthetic">Aesthetic Decor</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">Description</label>
                <textarea
                  placeholder="Detailed layout of product features, dimensions, specifications..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-xs sm:text-sm font-semibold focus:outline-none focus:border-indigo-400"
                />
              </div>

              {/* Price and Stock */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">Base Price (₹) *</label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    placeholder="2499.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none focus:border-indigo-400 font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">Inventory Stock Level *</label>
                  <input
                    type="number"
                    required
                    placeholder="20"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none focus:border-indigo-400 font-mono"
                  />
                </div>
              </div>

              {/* Custom Variations and Gift Note */}
              <div className="p-3.5 sm:p-4 bg-stone-50 rounded-2xl border border-stone-200/80 space-y-4">
                <h4 className="text-xs font-bold text-stone-800">Custom Variations & Options</h4>
                
                {/* Sizes lists */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Sizes / Specifications</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add size (e.g. XL, 100ml)"
                      value={customSizeInput}
                      onChange={(e) => setCustomSizeInput(e.target.value)}
                      className="flex-1 bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={addSize}
                      className="px-4 bg-indigo-600 text-white rounded-xl text-xs font-bold cursor-pointer active:scale-95"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {sizes.map(sz => (
                      <span key={sz} className="text-[11px] bg-white border border-stone-200 px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 shadow-2xs">
                        {sz}
                        <button type="button" onClick={() => removeSize(sz)} className="text-stone-400 hover:text-rose-500 font-bold text-sm">×</button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Colors lists */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Color Themes / Variants</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add color (e.g. Coral Rose, Sage)"
                      value={customColorInput}
                      onChange={(e) => setCustomColorInput(e.target.value)}
                      className="flex-1 bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={addColor}
                      className="px-4 bg-indigo-600 text-white rounded-xl text-xs font-bold cursor-pointer active:scale-95"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {colors.map(col => (
                      <span key={col} className="text-[11px] bg-white border border-stone-200 px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 shadow-2xs">
                        {col}
                        <button type="button" onClick={() => removeColor(col)} className="text-stone-400 hover:text-rose-500 font-bold text-sm">×</button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Gift Note Checkbox */}
                <div className="flex items-center justify-between border-t border-stone-200 pt-3 gap-3">
                  <div>
                    <h5 className="text-xs font-bold text-stone-800">Require Personalized Gift Note</h5>
                    <p className="text-[10px] text-stone-400 font-medium">Enables buyer custom note dedication text area at checkout.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={hasPersonalizedNote}
                    onChange={(e) => setHasPersonalizedNote(e.target.checked)}
                    className="w-5 h-5 text-indigo-600 focus:ring-indigo-500 border-stone-300 rounded cursor-pointer shrink-0"
                  />
                </div>
              </div>

              {/* Form submit */}
              <button
                type="submit"
                className="w-full py-3.5 sm:py-4 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white text-xs sm:text-sm font-bold uppercase tracking-wider rounded-xl sm:rounded-2xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-4 h-4" /> Publish Listing to Firestore
              </button>
            </form>
          </div>
        </main>
      )}

      {/* ORDER TRACKING PANEL */}
      {activeTab === 'seller-orders' && (
        <main className="p-3.5 sm:p-6 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
          <div className="bg-white border border-stone-150 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xs space-y-4">
            {/* Header with Search and Filter bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
              <div>
                <h3 className="font-sans font-bold text-stone-900 text-base">Incoming Orders & Fulfillment Desk</h3>
                <p className="text-[10px] sm:text-xs text-stone-400 font-medium">Manage order fulfillment status, print invoices, and record payments.</p>
              </div>

              {orders.some(o => o.id === 'order-101' || o.id === 'order-102') && (
                <button
                  type="button"
                  onClick={() => {
                    showConfirm(
                      "Are you sure you want to delete all trial/simulated orders? This will permanently remove them from the database.",
                      () => {
                        setOrders(prev => prev.filter(o => o.id !== 'order-101' && o.id !== 'order-102'));
                        showToast("Trial orders cleared.", 'info');
                      },
                      { title: "Delete Trial Orders", confirmText: "Yes, Clear Orders", confirmVariant: "rose" }
                    );
                  }}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-bold rounded-xl border border-rose-200 transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear Trial Orders
                </button>
              )}
            </div>

            {/* Search and Status Filters Toolbar */}
            <div className="space-y-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by Order ID, Customer Name, Product, Phone, or City..."
                  value={orderSearchQuery}
                  onChange={(e) => setOrderSearchQuery(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-8 py-2 text-xs sm:text-sm font-medium focus:outline-none focus:border-indigo-400"
                />
                {orderSearchQuery && (
                  <button
                    onClick={() => setOrderSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* 4 Status Section Filter Pills: All, Undelivered, Delivered, Cancelled */}
              <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
                {[
                  {
                    id: 'All',
                    label: 'All',
                    count: orders.length,
                  },
                  {
                    id: 'Undelivered',
                    label: 'Undelivered',
                    count: orders.filter(o => o.orderStatus !== 'Delivered' && o.orderStatus !== 'Cancelled').length,
                  },
                  {
                    id: 'Delivered',
                    label: 'Delivered',
                    count: orders.filter(o => o.orderStatus === 'Delivered').length,
                  },
                  {
                    id: 'Cancelled',
                    label: 'Cancelled',
                    count: orders.filter(o => o.orderStatus === 'Cancelled').length,
                  },
                ].map((section) => {
                  const isSelected = orderStatusFilter === section.id;
                  return (
                    <button
                      key={section.id}
                      onClick={() => setOrderStatusFilter(section.id)}
                      className={`px-3.5 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer shrink-0 border ${
                        isSelected
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                          : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100 hover:text-stone-900'
                      }`}
                    >
                      <span>{section.label}</span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-stone-200/80 text-stone-600'
                      }`}>
                        {section.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Orders List */}
            <div className="space-y-4">
              {filteredOrders.length === 0 ? (
                <div className="py-12 text-center text-stone-400 text-xs font-semibold">
                  {orders.length === 0 ? 'No active orders yet.' : 'No orders matched your search/filter criteria.'}
                </div>
              ) : (
                filteredOrders.map((o) => (
                  <div key={o.id} className="border border-stone-200 bg-white rounded-2xl overflow-hidden shadow-2xs">
                    {/* Order header row */}
                    <div className="bg-stone-50 px-3.5 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-200 gap-2">
                      <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                        <span className="text-xs font-mono font-bold text-indigo-600">ORDER #{o.id.toUpperCase()}</span>
                        <span className="text-stone-300 hidden sm:inline">|</span>
                        <span className="text-[10px] sm:text-[11px] font-semibold text-stone-500">
                          {new Date(o.timestamp).toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          o.paymentStatus === 'Paid' || o.paymentStatus === 'COD (Paid)'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-300'
                        }`}>
                          {o.paymentStatus || (o.paymentMethod?.toLowerCase().includes('cod') ? 'COD (Pending)' : 'Paid')}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          o.orderStatus === 'Processing' ? 'bg-amber-100 text-amber-700' :
                          o.orderStatus === 'Accepted' ? 'bg-blue-100 text-blue-700' :
                          o.orderStatus === 'Packed' ? 'bg-purple-100 text-purple-700' :
                          o.orderStatus === 'Shipped' ? 'bg-orange-100 text-orange-700' :
                          o.orderStatus === 'Delivered' ? 'bg-emerald-100 text-emerald-700' :
                          'bg-rose-100 text-rose-700'
                        }`}>
                          Status: {o.orderStatus}
                        </span>
                      </div>
                    </div>

                    {/* Order body */}
                    <div className="p-3.5 sm:p-5 flex flex-col lg:flex-row gap-4 sm:gap-6">
                      {/* Products list */}
                      <div className="flex-1 space-y-3">
                        <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest text-left">
                          Ordered Products ({o.productList.length})
                        </p>
                        {o.productList.map((item, idx) => (
                          <div key={idx} className="flex gap-3 items-center p-2 rounded-xl bg-stone-50/50 border border-stone-100">
                            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-stone-100 rounded-lg overflow-hidden shrink-0 border border-stone-200">
                              <img src={item.mediaUrl} alt={item.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            </div>
                            <div className="flex-1 min-w-0 text-left">
                              <h5 className="text-xs font-bold text-stone-800 truncate">{item.title}</h5>
                              <p className="text-[10px] text-stone-500 font-semibold mt-0.5">
                                Qty: {item.quantity} {item.selectedSize ? `• Size: ${item.selectedSize}` : ''} {item.selectedColor ? `• Color: ${item.selectedColor}` : ''}
                              </p>
                              {item.giftNote && (
                                <p className="text-[10px] bg-indigo-50 border border-indigo-100/50 p-1.5 rounded-md text-indigo-700 font-medium mt-1 inline-block">
                                  💌 Note: "{item.giftNote}"
                                </p>
                              )}
                            </div>
                            <span className="text-xs font-bold text-stone-900 font-mono shrink-0 ml-2">
                              ₹{(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Delivery address & Fulfillment controls */}
                      <div className="w-full lg:w-[420px] border-t lg:border-t-0 lg:border-l border-stone-200 pt-4 lg:pt-0 lg:pl-6 flex flex-col justify-between gap-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1 text-left">
                            <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Shipping Address</p>
                            <div className="text-xs font-medium text-stone-600 space-y-0.5">
                              <p className="font-bold text-stone-800">{o.shippingDetails?.name || 'Customer'}</p>
                              <p className="text-stone-500">{o.shippingDetails?.address || 'Standard Delivery Address'}</p>
                              <p className="text-stone-500">{o.shippingDetails?.city || 'City'}, {o.shippingDetails?.zipCode || '000000'}</p>
                              <p className="text-stone-500">Phone: {o.shippingDetails?.phone || 'N/A'}</p>
                            </div>
                          </div>

                          {/* Quick Manual Status override */}
                          <div className="space-y-1 text-left">
                            <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Override Status</p>
                            <select
                              value={o.orderStatus}
                              onChange={(e) => {
                                const newStat = e.target.value as any;
                                setOrders(prev => prev.map(item => item.id === o.id ? { ...item, orderStatus: newStat } : item));
                              }}
                              className="w-full bg-white border border-stone-200 text-stone-700 rounded-xl px-2.5 py-2 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                            >
                              <option value="Processing">Processing (New)</option>
                              <option value="Accepted">Accepted</option>
                              <option value="Packed">Packed / Ready</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </div>
                        </div>

                        {/* Order Management Actions Pipeline */}
                        <div className="border-t border-stone-100 pt-3 flex flex-col gap-2.5">
                          {/* Progress Line */}
                          <div className="flex items-center justify-between text-[8px] sm:text-[9px] font-bold text-stone-400 uppercase tracking-wide px-0.5">
                            <span className={o.orderStatus !== 'Cancelled' ? 'text-indigo-600' : ''}>Received</span>
                            <span className={['Accepted', 'Packed', 'Shipped', 'Delivered'].includes(o.orderStatus) ? 'text-indigo-600' : ''}>Accepted</span>
                            <span className={['Packed', 'Shipped', 'Delivered'].includes(o.orderStatus) ? 'text-indigo-600' : ''}>Packed</span>
                            <span className={['Shipped', 'Delivered'].includes(o.orderStatus) ? 'text-indigo-600' : ''}>Shipped</span>
                            <span className={o.orderStatus === 'Delivered' ? 'text-emerald-600' : ''}>Delivered</span>
                          </div>
                          
                          <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${o.orderStatus === 'Cancelled' ? 'bg-rose-500 w-full' : 'bg-indigo-600'}`}
                              style={{
                                width: o.orderStatus === 'Cancelled' ? '100%' :
                                       o.orderStatus === 'Processing' ? '20%' :
                                       o.orderStatus === 'Accepted' ? '40%' :
                                       o.orderStatus === 'Packed' ? '60%' :
                                       o.orderStatus === 'Shipped' ? '80%' : '100%'
                              }}
                            />
                          </div>

                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                            <div className="text-left">
                              <p className="text-[9px] text-stone-400 font-semibold uppercase">Grand Total</p>
                              <p className="text-sm font-black text-stone-900 font-mono">₹{o.totalAmount.toFixed(2)}</p>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                              {/* Mark COD Collected Button */}
                              {(o.paymentStatus === 'COD (Pending)' || (o.paymentMethod?.toLowerCase().includes('cod') && o.paymentStatus !== 'COD (Paid)' && o.paymentStatus !== 'Paid')) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    showConfirm(
                                      `ARE YOU SURE THE COD IS PAID? Mark Cash on Delivery payment of ₹${o.totalAmount.toFixed(2)} as collected for Order #${o.id}?`,
                                      () => {
                                        setOrders(prev => prev.map(item => item.id === o.id ? { ...item, paymentStatus: 'COD (Paid)' } : item));
                                        showToast(`Order #${o.id} marked as COD Paid!`, 'success');
                                      },
                                      {
                                        title: 'Confirm COD Payment',
                                        confirmText: 'Yes, Mark COD as Paid',
                                        confirmVariant: 'emerald'
                                      }
                                    );
                                  }}
                                  className="px-2.5 sm:px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase rounded-lg transition-all shadow-xs cursor-pointer flex items-center gap-1 active:scale-95"
                                  title="Mark Cash on Delivery payment as collected"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Mark COD Paid
                                </button>
                              )}

                              {/* View invoice */}
                              <button
                                onClick={() => setSelectedOrderForInvoice(o)}
                                className="px-2.5 sm:px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                                title="Print Invoice"
                              >
                                <FileText className="w-3.5 h-3.5" /> Invoice
                              </button>

                              {/* State Transition Action buttons */}
                              {o.orderStatus === 'Processing' && (
                                <>
                                  <button
                                    onClick={() => setOrders(prev => prev.map(item => item.id === o.id ? { ...item, orderStatus: 'Accepted' } : item))}
                                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase rounded-lg transition-all shadow-xs cursor-pointer active:scale-95"
                                  >
                                    Accept
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      showConfirm(
                                        `Are you sure you want to cancel/reject Order #${o.id}?`,
                                        () => {
                                          setOrders(prev => prev.map(item => item.id === o.id ? { ...item, orderStatus: 'Cancelled' } : item));
                                          showToast(`Order #${o.id} rejected.`, 'info');
                                        },
                                        { title: "Reject Order", confirmText: "Yes, Reject Order", confirmVariant: "rose" }
                                      );
                                    }}
                                    className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-black uppercase rounded-lg transition-all cursor-pointer active:scale-95"
                                  >
                                    Reject
                                  </button>
                                </>
                              )}

                              {o.orderStatus === 'Accepted' && (
                                <>
                                  <button
                                    onClick={() => setOrders(prev => prev.map(item => item.id === o.id ? { ...item, orderStatus: 'Packed' } : item))}
                                    className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-black uppercase rounded-lg transition-all shadow-xs cursor-pointer active:scale-95"
                                  >
                                    Pack Items
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      showConfirm(
                                        `Are you sure you want to cancel/reject Order #${o.id}?`,
                                        () => {
                                          setOrders(prev => prev.map(item => item.id === o.id ? { ...item, orderStatus: 'Cancelled' } : item));
                                          showToast(`Order #${o.id} rejected.`, 'info');
                                        },
                                        { title: "Reject Order", confirmText: "Yes, Reject Order", confirmVariant: "rose" }
                                      );
                                    }}
                                    className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-black uppercase rounded-lg transition-all cursor-pointer active:scale-95"
                                  >
                                    Reject
                                  </button>
                                </>
                              )}

                              {o.orderStatus === 'Packed' && (
                                <button
                                  onClick={() => setOrders(prev => prev.map(item => item.id === o.id ? { ...item, orderStatus: 'Shipped' } : item))}
                                  className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-[10px] font-black uppercase rounded-lg transition-all shadow-xs cursor-pointer active:scale-95"
                                >
                                  Ship Items
                                </button>
                              )}

                              {o.orderStatus === 'Shipped' && (
                                <button
                                  onClick={() => setOrders(prev => prev.map(item => item.id === o.id ? { ...item, orderStatus: 'Delivered' } : item))}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase rounded-lg transition-all shadow-xs cursor-pointer active:scale-95"
                                >
                                  Deliver Order
                                </button>
                              )}

                              {o.orderStatus === 'Delivered' && (
                                <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Fulfilled
                                </span>
                              )}

                              {o.orderStatus === 'Cancelled' && (
                                <span className="text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-lg flex items-center gap-1">
                                  Cancelled
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      )}

      {/* FEEDBACK & REVIEWS HUB PANEL */}
      {activeTab === 'seller-feedback' && (
        <main className="p-3.5 sm:p-6 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
          {/* Metrics summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {/* Total reviews */}
            <div className="p-4 sm:p-5 bg-white border border-stone-150 rounded-2xl flex items-center gap-3.5 shadow-2xs">
              <div className="p-2.5 sm:p-3 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
                <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
              </div>
              <div>
                <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Total Written Reviews</p>
                <h3 className="font-sans font-black text-xl sm:text-2xl text-stone-900 font-mono mt-0.5">{reviews.length}</h3>
              </div>
            </div>

            {/* Average rating */}
            {(() => {
              const avgRating = reviews.length > 0 
                ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
                : '5.0';
              return (
                <div className="p-4 sm:p-5 bg-white border border-stone-150 rounded-2xl flex items-center gap-3.5 shadow-2xs">
                  <div className="p-2.5 sm:p-3 bg-amber-50 text-amber-500 rounded-xl shrink-0">
                    <Star className="w-5 h-5 sm:w-6 sm:h-6 fill-amber-500 stroke-none" />
                  </div>
                  <div>
                    <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Average Store Rating</p>
                    <h3 className="font-sans font-black text-xl sm:text-2xl text-stone-900 font-mono mt-0.5">{avgRating} / 5.0</h3>
                  </div>
                </div>
              );
            })()}

            {/* Recommendation Rate */}
            {(() => {
              const recCount = reviews.filter(r => r.recommended).length;
              const recRate = reviews.length > 0 ? Math.round((recCount / reviews.length) * 100) : 100;
              return (
                <div className="p-4 sm:p-5 bg-white border border-stone-150 rounded-2xl flex items-center gap-3.5 shadow-2xs sm:col-span-3 lg:col-span-1">
                  <div className="p-2.5 sm:p-3 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
                    <ThumbsUp className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                  </div>
                  <div>
                    <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Recommendation Rate</p>
                    <h3 className="font-sans font-black text-xl sm:text-2xl text-stone-900 font-mono mt-0.5">{recRate}% Recommend</h3>
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            {/* Rating distribution widget */}
            <div className="bg-white border border-stone-150 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3.5">
              <h3 className="font-sans font-bold text-stone-900 text-sm flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-indigo-600" />
                Rating Distribution
              </h3>

              <div className="space-y-2.5">
                {[5, 4, 3, 2, 1].map(stars => {
                  const count = reviews.filter(r => r.rating === stars).length;
                  const percent = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
                  return (
                    <div key={stars} className="flex items-center gap-2.5 text-xs">
                      <span className="w-4 font-bold font-mono text-stone-600">{stars}★</span>
                      <div className="flex-1 bg-stone-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-amber-400 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="w-8 text-right font-mono font-bold text-stone-400 text-[11px]">{percent}%</span>
                    </div>
                  );
                })}
              </div>

              {/* Tag analysis helper */}
              <div className="border-t border-stone-100 pt-3 mt-2">
                <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2.5">Top Customer Tags</p>
                {(() => {
                  const tagCounts: Record<string, number> = {};
                  reviews.forEach(r => {
                    r.tags?.forEach(t => {
                      tagCounts[t] = (tagCounts[t] || 0) + 1;
                    });
                  });
                  const sortedTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]);

                  if (sortedTags.length === 0) {
                    return <p className="text-[10px] text-stone-400 font-semibold italic">No custom tags submitted yet.</p>;
                  }

                  return (
                    <div className="flex flex-wrap gap-1.5">
                      {sortedTags.map(([tag, count]) => (
                        <span key={tag} className="text-[10px] font-bold text-stone-600 bg-stone-50 border border-stone-200 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                          {tag}
                          <span className="text-[9px] font-mono font-extrabold text-indigo-600 bg-indigo-50 px-1 py-0.5 rounded-sm">{count}</span>
                        </span>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Customer reviews management list */}
            <div className="lg:col-span-2 bg-white border border-stone-150 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
              <h3 className="font-sans font-bold text-stone-900 text-sm">Customer Feedback Reviews</h3>

              <div className="space-y-3.5">
                {reviews.length === 0 ? (
                  <div className="py-12 text-center text-stone-400 text-xs font-semibold">No feedback reviews submitted yet.</div>
                ) : (
                  reviews.map((rev) => {
                    const matchedProd = products.find(p => p.id === rev.productId);
                    const isReplying = replyInputs[rev.id] !== undefined;

                    return (
                      <div key={rev.id} className="border border-stone-200 rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-2xs text-left">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-stone-100">
                          {/* Product info thumbnail */}
                          <div className="flex items-center gap-2.5 min-w-0">
                            {matchedProd && (
                              <img src={matchedProd.mediaUrls[0]} alt={matchedProd.title} className="w-10 h-10 rounded-lg object-cover border border-stone-100 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-stone-800 truncate max-w-xs">{matchedProd?.title || 'Boutique Item'}</p>
                              <p className="text-[9px] text-stone-400 font-medium">Order ID: <span className="font-mono">{rev.orderId}</span></p>
                            </div>
                          </div>

                          {/* Rating & Author details */}
                          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center">
                            <div className="flex text-amber-400">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-stone-200'}`}
                                />
                              ))}
                            </div>
                            <p className="text-[10px] text-stone-500 font-bold sm:mt-1">By {rev.author}</p>
                          </div>
                        </div>

                        {/* Review text & recommendation */}
                        <div className="space-y-2">
                          <p className="text-xs text-stone-700 font-medium italic leading-relaxed">
                            "{rev.text}"
                          </p>

                          <div className="flex flex-wrap gap-1">
                            <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              rev.recommended ? 'text-emerald-700 bg-emerald-50 border border-emerald-200' : 'text-rose-700 bg-rose-50 border border-rose-200'
                            }`}>
                              {rev.recommended ? <ThumbsUp className="w-2.5 h-2.5 text-emerald-600" /> : <ThumbsDown className="w-2.5 h-2.5 text-rose-500" />}
                              {rev.recommended ? 'Recommends Product' : 'Does Not Recommend'}
                            </span>
                            {rev.tags?.map(tag => (
                              <span key={tag} className="text-[9px] font-bold text-stone-500 bg-stone-50 border border-stone-200 px-2 py-0.5 rounded-full">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Reply Section */}
                        <div className="bg-stone-50 rounded-xl p-3 border border-stone-200/80 space-y-2">
                          {rev.reply ? (
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5 text-[10px] font-black text-indigo-600 uppercase tracking-wider">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Official Merchant Response
                              </div>
                              <p className="text-xs text-stone-800 font-semibold leading-relaxed">
                                {rev.reply}
                              </p>
                              <p className="text-[9px] text-stone-400 font-bold">
                                Responded on {new Date(rev.replyDate || '').toLocaleDateString()}
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {!isReplying ? (
                                <button
                                  onClick={() => setReplyInputs(prev => ({ ...prev, [rev.id]: '' }))}
                                  className="inline-flex items-center gap-1.5 text-[10px] font-bold text-indigo-600 bg-white hover:bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-lg transition-all cursor-pointer active:scale-95"
                                >
                                  <Reply className="w-3 h-3" />
                                  Write Official Response
                                </button>
                              ) : (
                                <div className="space-y-2">
                                  <textarea
                                    value={replyInputs[rev.id]}
                                    onChange={(e) => setReplyInputs(prev => ({ ...prev, [rev.id]: e.target.value }))}
                                    placeholder="Thank the customer, address sizing/material inquiries, or provide support..."
                                    rows={2}
                                    className="w-full bg-white border border-stone-200 text-xs p-2.5 rounded-xl focus:outline-none focus:border-indigo-400 font-semibold shadow-2xs"
                                  />
                                  <div className="flex justify-end gap-2">
                                    <button
                                      onClick={() => {
                                        setReplyInputs(prev => {
                                          const copy = { ...prev };
                                          delete copy[rev.id];
                                          return copy;
                                        });
                                      }}
                                      className="px-3 py-1.5 text-[10px] font-bold text-stone-500 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      onClick={() => {
                                        const rText = replyInputs[rev.id]?.trim();
                                        if (rText) {
                                          onAddReply(rev.id, rText);
                                          setReplyInputs(prev => {
                                            const copy = { ...prev };
                                            delete copy[rev.id];
                                            return copy;
                                          });
                                        }
                                      }}
                                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold rounded-lg shadow-2xs transition-colors cursor-pointer active:scale-95"
                                    >
                                      Submit Response
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </main>
      )}

      {/* Detailed Invoice & Order Receipt Modal for Seller */}
      {selectedOrderForInvoice && (() => {
        const ord = selectedOrderForInvoice;
        const subtotal = ord.productList.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const discount = ord.discountAmount !== undefined ? ord.discountAmount : (subtotal > ord.totalAmount ? (subtotal - ord.totalAmount) : 0);
        const shipping = ord.shippingFee !== undefined ? ord.shippingFee : (ord.totalAmount > subtotal ? (ord.totalAmount - subtotal) : 0);
        const taxInclusive = 0;

        return (
          <div className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-stone-200 shadow-2xl rounded-2xl sm:rounded-3xl w-full max-w-xl overflow-hidden flex flex-col max-h-[92vh]"
            >
              {/* Header */}
              <div className="bg-stone-50 border-b border-stone-200 px-4 sm:px-6 py-3.5 sm:py-4 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-2 sm:p-2.5 bg-indigo-50 text-indigo-600 rounded-xl sm:rounded-2xl shrink-0">
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-sans font-black text-stone-900 text-xs sm:text-sm tracking-tight">
                      Boutique Invoice (Seller Copy)
                    </h3>
                    <p className="text-[9px] sm:text-[10px] font-mono text-stone-400 font-bold mt-0.5 uppercase tracking-wide truncate max-w-[200px] sm:max-w-none">
                      SKYLARK-ORD-{ord.id.toUpperCase()}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrderForInvoice(null)}
                  className="p-1.5 hover:bg-stone-200 text-stone-400 hover:text-stone-700 rounded-xl transition-all cursor-pointer"
                  title="Close Invoice"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Contents */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
                {/* Store & Customer meta */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs">
                  <div className="space-y-1 text-left bg-stone-50 p-3 rounded-xl border border-stone-100">
                    <p className="text-[10px] font-mono font-bold text-indigo-600 uppercase">Artisan Merchant</p>
                    <p className="font-sans font-black text-stone-800 text-xs sm:text-sm">SKYLARK BOUTIQUE LTD.</p>
                  </div>
                  <div className="space-y-1 text-left bg-stone-50 p-3 rounded-xl border border-stone-100">
                    <p className="text-[10px] font-mono font-bold text-indigo-600 uppercase">Customer Billing</p>
                    <p className="font-sans font-black text-stone-800 text-xs sm:text-sm">{ord.shippingDetails?.name || 'Customer'}</p>
                    <p className="text-stone-500 text-[11px] leading-relaxed">
                      {ord.shippingDetails?.address || 'N/A'}, {ord.shippingDetails?.city || 'N/A'} {ord.shippingDetails?.zipCode || ''}<br />
                      Phone: {ord.shippingDetails?.phone || 'N/A'}
                    </p>
                  </div>
                </div>

                {/* Items billing table - responsive with horizontal scroll */}
                <div className="space-y-2">
                  <p className="text-[10px] font-mono font-bold text-indigo-600 uppercase tracking-widest text-left">Billed Items</p>
                  <div className="border border-stone-200 rounded-xl overflow-x-auto bg-white">
                    <table className="w-full text-left border-collapse min-w-[340px]">
                      <thead>
                        <tr className="bg-stone-100/70 border-b border-stone-200 text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider">
                          <th className="px-3 py-2">Item</th>
                          <th className="px-2 py-2 text-center">Qty</th>
                          <th className="px-2 py-2 text-right">Price</th>
                          <th className="px-3 py-2 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="text-xs divide-y divide-stone-100">
                        {ord.productList.map((item, index) => (
                          <tr key={index} className="bg-white">
                            <td className="px-3 py-2.5 text-left">
                              <p className="font-sans font-bold text-stone-800 text-xs">{item.title}</p>
                              <p className="text-[9px] text-stone-400 font-bold uppercase tracking-wider mt-0.5">
                                {item.selectedSize ? `Size: ${item.selectedSize}` : 'Standard'} {item.selectedColor ? `• ${item.selectedColor}` : ''}
                              </p>
                            </td>
                            <td className="px-2 py-2.5 text-center font-mono font-bold text-stone-600">{item.quantity}</td>
                            <td className="px-2 py-2.5 text-right font-mono text-stone-500">₹{item.price.toFixed(2)}</td>
                            <td className="px-3 py-2.5 text-right font-mono font-bold text-stone-900">₹{(item.price * item.quantity).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Invoice Financial Breakdown */}
                <div className="p-4 sm:p-5 bg-stone-900 text-stone-200 rounded-xl sm:rounded-2xl space-y-3 text-left">
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-indigo-300">
                    Grand Invoice Settlement Breakdown
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-stone-400">Item Subtotal</span>
                      <span className="font-mono font-bold text-white">₹{subtotal.toFixed(2)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between items-center text-emerald-400 font-bold">
                        <span>Coupon Discount</span>
                        <span className="font-mono">- ₹{discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="text-stone-400">Packaging & Shipping</span>
                      <span className="font-mono text-stone-300">{shipping > 0 ? `₹${shipping.toFixed(2)}` : 'Complimentary'}</span>
                    </div>
                    <div className="flex justify-between items-center text-stone-400">
                      <span>Payment Method</span>
                      <span className="font-mono font-bold text-stone-200">
                        {ord.paymentMethod || (ord.paymentStatus?.toLowerCase().includes('cod') ? 'Cash on Delivery (COD)' : 'Prepaid')}
                      </span>
                    </div>
                    {ord.razorpayPaymentId && (
                      <div className="flex justify-between items-center text-stone-400">
                        <span>Razorpay Payment ID</span>
                        <span className="font-mono font-semibold text-indigo-300 text-[10px]">
                          {ord.razorpayPaymentId}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between items-center text-stone-400">
                      <span>Payment Status</span>
                      <div className="flex items-center gap-2">
                        <span className={`font-mono font-bold px-2 py-0.5 rounded text-[10px] ${
                          ord.paymentStatus === 'Paid' || ord.paymentStatus === 'COD (Paid)'
                            ? 'text-emerald-400 bg-emerald-950/60 border border-emerald-800'
                            : 'text-amber-300 bg-amber-950/60 border border-amber-800'
                        }`}>
                          {ord.paymentStatus || (ord.paymentMethod?.toLowerCase().includes('cod') ? 'COD (Pending)' : 'Paid')}
                        </span>
                        {(ord.paymentStatus === 'COD (Pending)' || (ord.paymentMethod?.toLowerCase().includes('cod') && ord.paymentStatus !== 'COD (Paid)' && ord.paymentStatus !== 'Paid')) && (
                          <button
                            type="button"
                            onClick={() => {
                              showConfirm(
                                `ARE YOU SURE THE COD IS PAID? Mark Cash on Delivery payment of ₹${ord.totalAmount.toFixed(2)} as collected for Order #${ord.id}?`,
                                () => {
                                  setOrders(prev => prev.map(item => item.id === ord.id ? { ...item, paymentStatus: 'COD (Paid)' } : item));
                                  setSelectedOrderForInvoice(prev => prev ? { ...prev, paymentStatus: 'COD (Paid)' } : null);
                                  showToast(`Order #${ord.id} marked as COD Paid!`, 'success');
                                },
                                {
                                  title: 'Confirm COD Payment',
                                  confirmText: 'Yes, Mark COD as Paid',
                                  confirmVariant: 'emerald'
                                }
                              );
                            }}
                            className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-extrabold rounded transition-all cursor-pointer flex items-center gap-1 shadow-xs"
                          >
                            <CheckCircle2 className="w-3 h-3" /> Mark COD Paid
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between items-center border-t border-stone-800 pt-2 text-stone-400">
                      <span>Includes Applicable Taxes</span>
                      <span className="font-mono font-semibold text-stone-300">₹{taxInclusive.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center border-t border-stone-800 pt-2.5 text-xs sm:text-sm font-black text-white">
                      <span>
                        {ord.paymentStatus === 'COD (Pending)' || (ord.paymentMethod?.toLowerCase().includes('cod') && ord.paymentStatus !== 'COD (Paid)' && ord.paymentStatus !== 'Paid')
                          ? 'Collect On Delivery (COD)'
                          : 'Settled & Paid'}
                      </span>
                      <span className={`font-mono text-sm sm:text-base ${
                        ord.paymentStatus === 'COD (Pending)' || (ord.paymentMethod?.toLowerCase().includes('cod') && ord.paymentStatus !== 'COD (Paid)' && ord.paymentStatus !== 'Paid')
                          ? 'text-amber-400'
                          : 'text-indigo-300'
                      }`}>
                        ₹{ord.totalAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="bg-stone-50 border-t border-stone-200 p-3.5 sm:p-4 flex flex-col sm:flex-row gap-2 sm:gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    window.print();
                  }}
                  className="flex-1 py-2.5 border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95"
                >
                  <Printer className="w-4 h-4" />
                  <span>Download / Print Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrderForInvoice(null)}
                  className="flex-1 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95"
                >
                  Close Receipt
                </button>
              </div>
            </motion.div>
          </div>
        );
      })()}

      {/* --- INLINE TOAST SYSTEM --- */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-16 sm:bottom-6 right-3 sm:right-6 left-3 sm:left-auto z-50 sm:max-w-sm bg-stone-900/95 dark:bg-stone-950/95 text-white backdrop-blur-md border border-stone-800 rounded-2xl shadow-xl p-3.5 sm:p-4 flex gap-3 items-start"
          >
            <div className="shrink-0 mt-0.5">
              {toast.type === 'success' ? (
                <div className="p-1 bg-emerald-500/15 text-emerald-400 rounded-lg">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              ) : toast.type === 'error' ? (
                <div className="p-1 bg-rose-500/15 text-rose-400 rounded-lg">
                  <AlertTriangle className="w-4 h-4" />
                </div>
              ) : (
                <div className="p-1 bg-indigo-500/15 text-indigo-400 rounded-lg">
                  <Layers className="w-4 h-4" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0 space-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                {toast.type === 'success' ? 'Completed' : toast.type === 'error' ? 'Notice' : 'Portal Update'}
              </p>
              <p className="text-xs font-medium text-stone-100/90 leading-snug break-words">{toast.message}</p>
            </div>
            <button
              onClick={() => setToast(null)}
              className="p-1 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800/50 transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- SECURE MODAL CONFIRMATION DIALOG --- */}
      <AnimatePresence>
        {confirmDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmDialog(null)}
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-sm bg-white dark:bg-stone-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-stone-100 dark:border-stone-800 p-4 sm:p-5 space-y-4 text-left"
            >
              <div className="flex gap-3 items-start">
                <div className={`p-2.5 rounded-xl shrink-0 ${
                  confirmDialog.confirmVariant === 'emerald'
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400'
                    : confirmDialog.confirmVariant === 'indigo'
                    ? 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                    : 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400'
                }`}>
                  {confirmDialog.confirmVariant === 'emerald' ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5" />
                  )}
                </div>
                <div className="space-y-1 min-w-0">
                  <h4 className="font-sans font-black text-stone-900 dark:text-white text-sm">
                    {confirmDialog.title || (confirmDialog.confirmVariant === 'emerald' ? 'Confirm Action' : 'Action Required')}
                  </h4>
                  <p className="text-xs text-stone-600 dark:text-stone-300 font-medium leading-relaxed break-words">
                    {confirmDialog.message}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 justify-end pt-2 border-t border-stone-100 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setConfirmDialog(null)}
                  className="px-3.5 py-2 text-xs font-semibold text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const action = confirmDialog.onConfirm;
                    setConfirmDialog(null);
                    await action();
                  }}
                  className={`px-4 py-2 text-xs font-bold text-white rounded-xl shadow-2xs hover:shadow-sm transition-all cursor-pointer active:scale-95 ${
                    confirmDialog.confirmVariant === 'emerald'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : confirmDialog.confirmVariant === 'indigo'
                      ? 'bg-indigo-600 hover:bg-indigo-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {confirmDialog.confirmText || 'Yes, Execute'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
