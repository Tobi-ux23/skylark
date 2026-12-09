import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ShoppingBag,
  Gift,
  Tag,
  TrendingUp,
  Plus,
  Trash2,
  Edit2,
  Check,
  Eye,
  EyeOff,
  Layout,
  Percent,
  Activity,
  Save,
  RotateCcw,
  CheckCircle2,
  IndianRupee,
  Lock,
  Menu,
  ChevronRight,
  ShieldCheck,
  X,
  PlusCircle,
  Clock,
  Briefcase,
  Globe,
  Search,
  Code,
  CheckSquare,
  Info,
  ExternalLink,
  AlertCircle,
  LogOut,
  Bell,
  Send,
  Megaphone,
  Users,
  BellRing,
  CheckCheck
} from 'lucide-react';
import { Product, Order, UserProfile, PromoSlide, Coupon, SEOSettings, AppNotification } from '../types';
import { db } from '../firebase';
import { collection, doc, setDoc, onSnapshot, deleteDoc } from 'firebase/firestore';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
  Cell
} from 'recharts';

interface AdminViewProps {
  products: Product[];
  orders: Order[];
  promoSlides: PromoSlide[];
  setPromoSlides: React.Dispatch<React.SetStateAction<PromoSlide[]>>;
  coupons: Coupon[];
  setCoupons: React.Dispatch<React.SetStateAction<Coupon[]>>;
  isDarkMode: boolean;
  onToggleSidebar?: () => void;
  user: UserProfile;
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
  seoSettings: SEOSettings;
  setSeoSettings: React.Dispatch<React.SetStateAction<SEOSettings>>;
  onLogout?: () => void;
}

export default function AdminView({
  products,
  orders,
  promoSlides,
  setPromoSlides,
  coupons,
  setCoupons,
  isDarkMode,
  onToggleSidebar,
  user,
  activeTab,
  setActiveTab,
  seoSettings,
  setSeoSettings,
  onLogout
}: AdminViewProps) {
  const [activeAdminTab, setActiveAdminTab] = useState<'banners' | 'coupons' | 'analytics' | 'seo' | 'notifier'>('banners');

  // Broadcast Notifier State
  const [notifTitle, setNotifTitle] = useState('Important Seller Announcement');
  const [notifMessage, setNotifMessage] = useState('');
  const [targetAudience, setTargetAudience] = useState<'seller' | 'customer' | 'all'>('seller');
  const [isSendingNotif, setIsSendingNotif] = useState(false);
  const [notifSuccessToast, setNotifSuccessToast] = useState<string | null>(null);
  const [sentNotifications, setSentNotifications] = useState<AppNotification[]>([]);

  // Real-time listener for all broadcast notifications
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'notifications'), (snapshot) => {
      const loaded: AppNotification[] = [];
      snapshot.forEach((doc) => {
        loaded.push({ id: doc.id, ...doc.data() } as AppNotification);
      });
      loaded.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      setSentNotifications(loaded);
    }, (err) => {
      console.warn("Could not sync notifications in AdminView:", err);
    });
    return () => unsubscribe();
  }, []);

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifMessage.trim()) return;

    setIsSendingNotif(true);
    try {
      const notifRef = doc(collection(db, 'notifications'));
      const newNotif: AppNotification = {
        id: notifRef.id,
        title: notifTitle.trim() || 'Admin Notice',
        text: notifMessage.trim(),
        date: 'Just now',
        read: false,
        type: 'broadcast',
        recipientRole: targetAudience,
        createdAt: new Date().toISOString()
      };
      await setDoc(notifRef, newNotif);

      const targetLabel = targetAudience === 'seller' ? 'all sellers' : targetAudience === 'customer' ? 'all customers' : 'all platform users';
      setNotifSuccessToast(`Broadcast notification successfully delivered to ${targetLabel}!`);
      setNotifMessage('');
      setTimeout(() => setNotifSuccessToast(null), 5000);
    } catch (err) {
      console.error("Error sending broadcast notification:", err);
      alert("Failed to send notification. Please check your connection.");
    } finally {
      setIsSendingNotif(false);
    }
  };

  const handleDeleteBroadcast = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'notifications', id));
    } catch (err) {
      console.error("Error deleting notification:", err);
    }
  };

  // Sync with App.tsx activeTab
  useEffect(() => {
    if (activeTab) {
      if (activeTab === 'admin-banners' || activeTab === 'banners') {
        setActiveAdminTab('banners');
      } else if (activeTab === 'admin-coupons' || activeTab === 'coupons') {
        setActiveAdminTab('coupons');
      } else if (activeTab === 'admin-analytics' || activeTab === 'analytics') {
        setActiveAdminTab('analytics');
      } else if (activeTab === 'admin-seo' || activeTab === 'seo') {
        setActiveAdminTab('seo');
      } else if (activeTab === 'admin-notifier' || activeTab === 'notifier') {
        setActiveAdminTab('notifier');
      }
    }
  }, [activeTab]);

  const handleAdminTabChange = (tab: 'banners' | 'coupons' | 'analytics' | 'seo' | 'notifier') => {
    setActiveAdminTab(tab);
    if (setActiveTab) {
      setActiveTab(`admin-${tab}`);
    }
  };

  // SEO settings local states
  const [localMetaTitle, setLocalMetaTitle] = useState(seoSettings.metaTitle);
  const [localMetaDescription, setLocalMetaDescription] = useState(seoSettings.metaDescription);
  const [localMetaKeywords, setLocalMetaKeywords] = useState(seoSettings.metaKeywords);
  const [localOgTitle, setLocalOgTitle] = useState(seoSettings.ogTitle);
  const [localOgDescription, setLocalOgDescription] = useState(seoSettings.ogDescription);
  const [localOgImage, setLocalOgImage] = useState(seoSettings.ogImage);
  const [localOgUrl, setLocalOgUrl] = useState(seoSettings.ogUrl);
  const [localTwitterCard, setLocalTwitterCard] = useState<'summary' | 'summary_large_image'>(seoSettings.twitterCard);

  // Sync local states if global prop changes
  useEffect(() => {
    setLocalMetaTitle(seoSettings.metaTitle);
    setLocalMetaDescription(seoSettings.metaDescription);
    setLocalMetaKeywords(seoSettings.metaKeywords);
    setLocalOgTitle(seoSettings.ogTitle);
    setLocalOgDescription(seoSettings.ogDescription);
    setLocalOgImage(seoSettings.ogImage);
    setLocalOgUrl(seoSettings.ogUrl);
    setLocalTwitterCard(seoSettings.twitterCard);
  }, [seoSettings]);

  // Slide Form States
  const [selectedSlideId, setSelectedSlideId] = useState<number | null>(null);
  const [editTag, setEditTag] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editButtonText, setEditButtonText] = useState('');
  const [editGradient, setEditGradient] = useState('');
  const [editIsDark, setEditIsDark] = useState(true);
  const [editIconName, setEditIconName] = useState<'Sparkles' | 'ShoppingBag' | 'Gift' | 'Tag' | 'TrendingUp'>('Sparkles');
  const [editImage, setEditImage] = useState('');
  const [editCategory, setEditCategory] = useState<'Clothing' | 'Gifts' | 'Bouquets' | 'Aesthetic' | 'All'>('All');
  const [editTabLink, setEditTabLink] = useState('');

  // Coupon Form States
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState('20'); // as percentage string
  const [newCouponDesc, setNewCouponDesc] = useState('');

  // System Logs
  const [adminLogs, setAdminLogs] = useState<{ id: string; time: string; action: string; user: string }[]>([
    { id: '1', time: '13:32:10', action: 'System initialized and loaded default boutique components.', user: 'System Console' },
    { id: '2', time: '13:34:15', action: 'Adjusted slide: "New Collection" to include sparkle accents.', user: 'Skylark Store Admin' },
    { id: '3', time: '13:35:50', action: 'Synchronized orders and live transaction records with Firestore.', user: 'Razorpay Agent' }
  ]);

  const addLog = (action: string) => {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    setAdminLogs(prev => [
      { id: Date.now().toString(), time: timeStr, action, user: user.displayName || 'Administrator' },
      ...prev
    ]);
  };

  // Pre-defined Gradient Presets for easy selection
  const gradientPresets = [
    { name: 'Cosmic Indigo', value: 'from-purple-100 via-indigo-100 to-rose-100', textDark: true },
    { name: 'Royal Twilight', value: 'from-indigo-600 to-purple-500', textDark: false },
    { name: 'Vibrant Rose', value: 'from-rose-500 to-pink-500', textDark: false },
    { name: 'Emerald Forest', value: 'from-teal-600 to-emerald-500', textDark: false },
    { name: 'Sunset Bronze', value: 'from-amber-500 to-orange-600', textDark: false },
    { name: 'Charcoal Minimal', value: 'from-stone-800 to-stone-950', textDark: false }
  ];

  // Load selected slide into editor
  const handleSelectSlide = (slide: PromoSlide) => {
    setSelectedSlideId(slide.id);
    setEditTag(slide.tag);
    setEditTitle(slide.title);
    setEditDesc(slide.desc);
    setEditButtonText(slide.buttonText);
    setEditGradient(slide.gradient);
    setEditIsDark(slide.isDark);
    setEditIconName(slide.iconName);
    setEditImage(slide.image || '');
    setEditCategory(slide.actionCategory || 'All');
    setEditTabLink(slide.actionTab || '');
  };

  // Save edited slide
  const handleSaveSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlideId) return;

    setPromoSlides(prev => prev.map(slide => {
      if (slide.id === selectedSlideId) {
        return {
          ...slide,
          tag: editTag,
          title: editTitle,
          desc: editDesc,
          buttonText: editButtonText,
          gradient: editGradient,
          isDark: editIsDark,
          iconName: editIconName,
          image: editImage.trim() || undefined,
          actionCategory: editCategory,
          actionTab: editTabLink.trim() || undefined
        };
      }
      return slide;
    }));

    addLog(`Updated promotional home banner slide ID #${selectedSlideId}: "${editTitle.replace('\n', ' ')}"`);
    setSelectedSlideId(null);
  };

  // Toggle Slide Active State
  const handleToggleSlideActive = (id: number, currentStatus: boolean) => {
    setPromoSlides(prev => prev.map(s => s.id === id ? { ...s, isActive: !currentStatus } : s));
    addLog(`${currentStatus ? 'Deactivated' : 'Activated'} home slide ID #${id}`);
  };

  // Add New Dynamic Slide
  const handleAddNewSlide = () => {
    const nextId = Math.max(...promoSlides.map(s => s.id), 0) + 1;
    const newSlide: PromoSlide = {
      id: nextId,
      tag: "Limited Offer",
      title: "New Promotional\nSpotlight ✨",
      desc: "Customize this subtitle from your administrator command center panels in real-time.",
      buttonText: "Discover Now",
      actionCategory: 'All',
      gradient: "from-amber-500 to-orange-600",
      isDark: false,
      iconName: 'Sparkles',
      isActive: true
    };

    setPromoSlides(prev => [...prev, newSlide]);
    addLog(`Created new dynamic home slide ID #${nextId}`);
    handleSelectSlide(newSlide);
  };

  // Add Coupon
  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = newCouponCode.trim().toUpperCase();
    if (!code) return;

    if (coupons.some(c => c.code === code)) {
      alert('A campaign discount code with this coupon already exists.');
      return;
    }

    const isFixed2 = newCouponDiscount === 'fixed_2';
    const discountVal = isFixed2 ? 0 : parseFloat(newCouponDiscount) / 100;
    const newC: Coupon = {
      code,
      discount: discountVal,
      description: newCouponDesc.trim() || (isFixed2 ? 'Any product for ₹2 only' : `${newCouponDiscount}% Discount Coupon`),
      isActive: true,
      ...(isFixed2 ? { fixedUnitPrice: 2, freeShipping: true } : {})
    };

    setCoupons(prev => [...prev, newC]);
    addLog(`Created and deployed dynamic coupon code: "${code}" (${isFixed2 ? '₹2 Fixed Price' : `${newCouponDiscount}% Off`})`);
    setNewCouponCode('');
    setNewCouponDesc('');
  };

  // Toggle Coupon Active Status
  const handleToggleCoupon = (code: string, currentStatus: boolean) => {
    setCoupons(prev => prev.map(c => c.code === code ? { ...c, isActive: !currentStatus } : c));
    addLog(`${currentStatus ? 'Suspended' : 'Activated'} coupon code: "${code}"`);
  };

  // Delete Coupon
  const handleDeleteCoupon = (code: string) => {
    setCoupons(prev => prev.filter(c => c.code !== code));
    addLog(`Purged coupon code: "${code}" from server store memory.`);
  };

  // Calculations for Admin Stats Card
  const totalGrossVolume = orders.reduce((sum, o) => (o.paymentStatus === 'Paid' || o.paymentStatus === 'COD (Paid)') ? sum + o.totalAmount : sum, 0);
  const totalTransactionInvoices = orders.length;
  const activeBannersCount = promoSlides.filter(s => s.isActive).length;
  const activeDiscountDealsCount = coupons.filter(c => c.isActive).length;

  // Dynamic Calculation for Collection Metrics (Revenue and Units sold)
  const realCategoryRevenue: Record<string, number> = { Clothing: 0, Gifts: 0, Bouquets: 0, Aesthetic: 0, Others: 0 };
  const realCategoryUnits: Record<string, number> = { Clothing: 0, Gifts: 0, Bouquets: 0, Aesthetic: 0, Others: 0 };

  orders.forEach(order => {
    if (order.paymentStatus === 'Paid' || order.paymentStatus === 'COD (Paid)') {
      order.productList.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        let catKey = 'Others';
        if (product) {
          const rawCat = product.category;
          if (rawCat === 'Clothing') catKey = 'Clothing';
          else if (rawCat === 'Gifts') catKey = 'Gifts';
          else if (rawCat === 'Bouquets') catKey = 'Bouquets';
          else if (rawCat === 'Aesthetic') catKey = 'Aesthetic';
        }
        realCategoryRevenue[catKey] = (realCategoryRevenue[catKey] || 0) + (item.price * item.quantity);
        realCategoryUnits[catKey] = (realCategoryUnits[catKey] || 0) + item.quantity;
      });
    }
  });

  // Base configurations matching screenshots precisely
  const customCollectionsConfig = [
    { id: 'clothing', name: 'Clothing', categoryKey: 'Clothing', baseRevenue: 320000, baseUnitsSold: 640, baseAvgPrice: 500, baseTrend: 12, color: '#3b82f6' },
    { id: 'gifts', name: 'Gifts', categoryKey: 'Gifts', baseRevenue: 270000, baseUnitsSold: 540, baseAvgPrice: 500, baseTrend: 8, color: '#10b981' },
    { id: 'bouquets', name: 'Bouquets', categoryKey: 'Bouquets', baseRevenue: 220000, baseUnitsSold: 440, baseAvgPrice: 500, baseTrend: -3, color: '#f59e0b' },
    { id: 'aesthetic', name: 'Aesthetic', categoryKey: 'Aesthetic', baseRevenue: 200000, baseUnitsSold: 200, baseAvgPrice: 1000, baseTrend: 5, color: '#6366f1' },
    { id: 'others', name: 'Others', categoryKey: 'Others', baseRevenue: 100000, baseUnitsSold: 260, baseAvgPrice: 385, baseTrend: 2, color: '#8e8e93' }
  ];

  const collectionsWithShares = customCollectionsConfig.map(config => {
    const liveRevenue = realCategoryRevenue[config.categoryKey] || 0;
    const liveUnits = realCategoryUnits[config.categoryKey] || 0;

    const totalRevenue = config.baseRevenue + liveRevenue;
    const totalUnits = config.baseUnitsSold + liveUnits;
    const avgPrice = totalUnits > 0 ? Math.round(totalRevenue / totalUnits) : config.baseAvgPrice;

    return {
      id: config.id,
      name: config.name,
      revenue: totalRevenue,
      unitsSold: totalUnits,
      unitsScaled: totalUnits * 100, // scaled by 100 to align nicely with revenue scale
      avgPrice,
      trend: config.baseTrend,
      color: config.color
    };
  });

  // Calculate percentage share dynamically based on total revenue
  const totalMergedRevenue = collectionsWithShares.reduce((sum, item) => sum + item.revenue, 0);
  const finalCollectionsData = collectionsWithShares.map(item => {
    const shareOfSales = totalMergedRevenue > 0 ? Math.round((item.revenue / totalMergedRevenue) * 100) : 0;
    return {
      ...item,
      shareOfSales
    };
  });

  // Chart Data: Daily Revenue
  const dailySalesMap: Record<string, number> = {};
  orders.forEach(order => {
    if (order.paymentStatus === 'Paid' || order.paymentStatus === 'COD (Paid)') {
      const dateLabel = new Date(order.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      dailySalesMap[dateLabel] = (dailySalesMap[dateLabel] || 0) + order.totalAmount;
    }
  });

  const chartDataRevenueOverTime = Object.keys(dailySalesMap).map(date => ({
    date,
    revenue: dailySalesMap[date]
  })).slice(-7); // Last 7 unique days

  return (
    <div className={`h-full flex flex-col ${isDarkMode ? 'bg-stone-950 text-stone-100' : 'bg-stone-50 text-stone-800'}`}>
      
      {/* Header Panel */}
      <header className="p-4 md:p-6 border-b border-stone-100 bg-white flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="p-2.5 bg-stone-50 hover:bg-stone-100 rounded-xl border border-stone-200 text-stone-600 transition-all flex items-center justify-center shrink-0 cursor-pointer"
              title="Open Admin Menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <Briefcase className="w-5.5 h-5.5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-sans font-extrabold text-base md:text-lg text-stone-900 tracking-tight">Website Control Center</h1>
              <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[9px] font-extrabold rounded-full tracking-wider uppercase">
                Administrator
              </span>
            </div>
            <p className="text-[10px] text-stone-400 font-medium">Manage promotions, campaign slides, discount coupons & system metadata.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
            <ShieldCheck className="w-4 h-4" />
            <span>System Secure Mode</span>
          </div>
          {onLogout && (
            <button
              onClick={onLogout}
              className="p-2.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 border border-stone-100 hover:border-rose-100 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold bg-white"
              title="Log Out Session"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Log Out</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 max-w-7xl mx-auto w-full">
        
        {/* Statistics Cards Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-stone-100 rounded-2xl p-4 md:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider">Gross Platform sales</span>
              <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                <IndianRupee className="w-4 h-4" />
              </div>
            </div>
            <p className="font-sans font-black text-xl md:text-2xl text-stone-900">
              ₹{totalGrossVolume.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-emerald-600 font-semibold mt-1">Platform-wide secure settlements</p>
          </div>

          <div className="bg-white border border-stone-100 rounded-2xl p-4 md:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider">Invoices & Audits</span>
              <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <p className="font-sans font-black text-xl md:text-2xl text-stone-900">{totalTransactionInvoices}</p>
            <p className="text-[10px] text-stone-400 font-medium mt-1">Total orders processed</p>
          </div>

          <div className="bg-white border border-stone-100 rounded-2xl p-4 md:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider">Active Promo Banners</span>
              <div className="p-1.5 bg-purple-50 text-purple-600 rounded-lg">
                <Layout className="w-4 h-4" />
              </div>
            </div>
            <p className="font-sans font-black text-xl md:text-2xl text-stone-900">
              {activeBannersCount} <span className="text-xs font-normal text-stone-400">/ {promoSlides.length}</span>
            </p>
            <p className="text-[10px] text-stone-400 font-medium mt-1">Interactive slider slides</p>
          </div>

          <div className="bg-white border border-stone-100 rounded-2xl p-4 md:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider">Active Coupon Deals</span>
              <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
                <Percent className="w-4 h-4" />
              </div>
            </div>
            <p className="font-sans font-black text-xl md:text-2xl text-stone-900">{activeDiscountDealsCount}</p>
            <p className="text-[10px] text-stone-400 font-medium mt-1">Live customer promo codes</p>
          </div>
        </section>

        {/* Tab Controls */}
        <div className="border-b border-stone-150 flex gap-4 md:gap-6 overflow-x-auto">
          <button
            onClick={() => handleAdminTabChange('banners')}
            className={`py-3 text-xs md:text-sm font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeAdminTab === 'banners'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-stone-400 hover:text-stone-700'
            }`}
          >
            <Layout className="w-4 h-4" />
            Manage Home Banners
          </button>
          <button
            onClick={() => handleAdminTabChange('coupons')}
            className={`py-3 text-xs md:text-sm font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeAdminTab === 'coupons'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-stone-400 hover:text-stone-700'
            }`}
          >
            <Percent className="w-4 h-4" />
            Flash Sales & Coupons
          </button>
          <button
            onClick={() => handleAdminTabChange('analytics')}
            className={`py-3 text-xs md:text-sm font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeAdminTab === 'analytics'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-stone-400 hover:text-stone-700'
            }`}
          >
            <Activity className="w-4 h-4" />
            Analytics & System Logs
          </button>
          <button
            onClick={() => handleAdminTabChange('seo')}
            className={`py-3 text-xs md:text-sm font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeAdminTab === 'seo'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-stone-400 hover:text-stone-700'
            }`}
          >
            <Globe className="w-4 h-4" />
            SEO Settings
          </button>
          <button
            onClick={() => handleAdminTabChange('notifier')}
            className={`py-3 text-xs md:text-sm font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeAdminTab === 'notifier'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-stone-400 hover:text-stone-700'
            }`}
          >
            <Bell className="w-4 h-4 text-indigo-500" />
            Broadcast Notifier
            <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-700 text-[9px] font-extrabold rounded-full">Sellers</span>
          </button>
        </div>

        {/* Tab Contents: Banners */}
        {activeAdminTab === 'banners' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Side: Banners List (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-extrabold text-stone-800 uppercase tracking-wider">Home Showcase Carousel</h3>
                  <p className="text-[10px] text-stone-400 font-medium">Slides active on the client storefront hero loop</p>
                </div>
                <button
                  onClick={handleAddNewSlide}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] rounded-xl shadow-xs transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add New Slide
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {promoSlides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className={`bg-white border rounded-2xl p-4 transition-all relative overflow-hidden ${
                      selectedSlideId === slide.id 
                        ? 'border-indigo-500 ring-2 ring-indigo-500/10' 
                        : 'border-stone-100 hover:border-stone-200'
                    }`}
                  >
                    {/* Background gradient indicator band at left */}
                    <div className={`absolute top-0 bottom-0 left-0 w-2.5 bg-gradient-to-b ${slide.gradient}`} />

                    <div className="pl-3 flex items-start justify-between gap-4">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-stone-400">#SLIDE {slide.id}</span>
                          <span className="px-2 py-0.5 bg-stone-100 text-stone-600 text-[9px] font-extrabold rounded-full uppercase tracking-wider">
                            {slide.tag}
                          </span>
                          {!slide.isActive && (
                            <span className="px-2 py-0.5 bg-rose-50 text-rose-600 text-[9px] font-extrabold rounded-full uppercase tracking-wider flex items-center gap-0.5">
                              <EyeOff className="w-2.5 h-2.5" /> Hidden
                            </span>
                          )}
                        </div>
                        <h4 className="font-sans font-extrabold text-sm text-stone-900 whitespace-pre-line leading-tight">
                          {slide.title}
                        </h4>
                        <p className="text-[11px] text-stone-500 font-medium line-clamp-1">{slide.desc}</p>
                        
                        <div className="flex items-center gap-3 pt-2 text-[10px] font-bold text-stone-400">
                          <span>Action: <strong className="text-stone-700">{slide.actionCategory ? `Category (${slide.actionCategory})` : `Tab link (${slide.actionTab})`}</strong></span>
                          <span>•</span>
                          <span>Button: <strong className="text-stone-700">{slide.buttonText}</strong></span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleToggleSlideActive(slide.id, slide.isActive)}
                            className={`p-2 rounded-xl border transition-all cursor-pointer ${
                              slide.isActive 
                                ? 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100' 
                                : 'bg-stone-50 text-stone-400 border-stone-200 hover:bg-stone-100'
                            }`}
                            title={slide.isActive ? "Hide Slide" : "Show Slide"}
                          >
                            {slide.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => handleSelectSlide(slide)}
                            className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 hover:bg-indigo-100 transition-all cursor-pointer"
                            title="Edit Slide"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          {promoSlides.length > 1 && (
                            <button
                              onClick={() => {
                                setPromoSlides(prev => prev.filter(s => s.id !== slide.id));
                                addLog(`Purged home slide ID #${slide.id}`);
                                if (selectedSlideId === slide.id) setSelectedSlideId(null);
                              }}
                              className="p-2 rounded-xl bg-rose-50 text-rose-500 border border-rose-100 hover:bg-rose-100 transition-all cursor-pointer"
                              title="Delete Slide"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        {slide.image && (
                          <img
                            src={slide.image}
                            alt="Banner visual preview"
                            className="w-14 h-10 object-cover rounded-md border border-stone-100 shadow-xs mt-1"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Side: Slide Form Editor (5 cols) */}
            <div className="lg:col-span-5">
              {selectedSlideId ? (
                <form onSubmit={handleSaveSlide} className="bg-white border border-stone-100 rounded-3xl p-5 shadow-xs space-y-4 sticky top-24">
                  <div className="flex items-center justify-between border-b border-stone-50 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                        <Edit2 className="w-3.5 h-3.5" />
                      </div>
                      <h3 className="text-xs font-black text-stone-900 uppercase tracking-wider">Edit Slide #{selectedSlideId}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedSlideId(null)}
                      className="p-1.5 text-stone-400 hover:text-stone-600 hover:bg-stone-50 rounded-lg transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-3 text-left">
                    <div>
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider px-1">Promo Tag</label>
                      <input
                        type="text"
                        required
                        value={editTag}
                        onChange={(e) => setEditTag(e.target.value)}
                        placeholder="e.g. New Collection, Special Offer"
                        className="w-full mt-1 px-3 py-2 bg-stone-50/50 border border-stone-150 rounded-xl text-stone-900 text-xs font-semibold focus:outline-hidden focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider px-1">Slide Title (Use \n for line break)</label>
                      <textarea
                        required
                        rows={2}
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="e.g. Find Your Style,\nLove Your Look ✨"
                        className="w-full mt-1 px-3 py-2 bg-stone-50/50 border border-stone-150 rounded-xl text-stone-900 text-xs font-semibold focus:outline-hidden focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider px-1">Slide Subtitle / Description</label>
                      <textarea
                        required
                        rows={3}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Discover the latest aesthetic details and luxury home collections..."
                        className="w-full mt-1 px-3 py-2 bg-stone-50/50 border border-stone-150 rounded-xl text-stone-900 text-xs font-medium focus:outline-hidden focus:border-indigo-500 leading-relaxed"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider px-1">Button Text</label>
                        <input
                          type="text"
                          required
                          value={editButtonText}
                          onChange={(e) => setEditButtonText(e.target.value)}
                          placeholder="e.g. Shop Now"
                          className="w-full mt-1 px-3 py-2 bg-stone-50/50 border border-stone-150 rounded-xl text-stone-900 text-xs font-semibold focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider px-1">Action Link (Category)</label>
                        <select
                          value={editCategory}
                          onChange={(e) => {
                            setEditCategory(e.target.value as any);
                            setEditTabLink('');
                          }}
                          className="w-full mt-1 px-3 py-2 bg-stone-50/50 border border-stone-150 rounded-xl text-stone-900 text-xs font-semibold focus:outline-hidden focus:border-indigo-500 cursor-pointer"
                        >
                          <option value="All">All Products</option>
                          <option value="Clothing">Clothing</option>
                          <option value="Bouquets">Bouquets</option>
                          <option value="Gifts">Gifts</option>
                          <option value="Aesthetic">Aesthetic</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider px-1">Optional Feature Image URL</label>
                      <input
                        type="url"
                        value={editImage}
                        onChange={(e) => setEditImage(e.target.value)}
                        placeholder="e.g. https://images.unsplash.com/photo-..."
                        className="w-full mt-1 px-3 py-2 bg-stone-50/50 border border-stone-150 rounded-xl text-stone-900 text-xs font-medium focus:outline-hidden focus:border-indigo-500"
                      />
                    </div>

                    {/* Gradient Preset Selector */}
                    <div>
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider px-1">Background Gradient Accent</label>
                      <div className="grid grid-cols-3 gap-2 mt-1.5">
                        {gradientPresets.map((g) => (
                          <button
                            key={g.name}
                            type="button"
                            onClick={() => {
                              setEditGradient(g.value);
                              setEditIsDark(!g.textDark);
                            }}
                            className={`p-2 rounded-xl text-[9px] font-bold border transition-all text-center flex flex-col items-center gap-1 cursor-pointer ${
                              editGradient === g.value 
                                ? 'border-indigo-600 ring-2 ring-indigo-500/10' 
                                : 'border-stone-100 hover:border-stone-200'
                            }`}
                          >
                            <div className={`w-full h-4 rounded-sm bg-gradient-to-r ${g.value}`} />
                            <span className="text-stone-700 truncate w-full">{g.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-2.5 bg-stone-50 rounded-xl border border-stone-100 mt-2">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-stone-700">Dark Text Layout?</span>
                        <span className="text-[9px] text-stone-400 font-medium">Use for light gradients</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditIsDark(!editIsDark)}
                        className={`w-10 h-5 rounded-full p-0.5 transition-all relative flex items-center cursor-pointer ${
                          !editIsDark ? 'bg-indigo-600' : 'bg-stone-300'
                        }`}
                      >
                        <span className={`w-4 h-4 bg-white rounded-full shadow-xs transition-all absolute ${
                          !editIsDark ? 'right-0.5' : 'left-0.5'
                        }`} />
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-3 border-t border-stone-50">
                    <button
                      type="button"
                      onClick={() => setSelectedSlideId(null)}
                      className="flex-1 py-2 text-xs font-bold text-stone-500 hover:text-stone-800 bg-stone-100 rounded-xl transition-all cursor-pointer"
                    >
                      Discard
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Save Changes
                    </button>
                  </div>
                </form>
              ) : (
                <div className="bg-stone-50 border border-dashed border-stone-200 rounded-3xl p-8 text-center space-y-3 flex flex-col items-center justify-center h-64 sticky top-24">
                  <div className="p-3 bg-white text-stone-400 rounded-full shadow-xs">
                    <Layout className="w-6 h-6 stroke-[1.8]" />
                  </div>
                  <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider">Slide Configuration Form</h4>
                  <p className="text-[10px] text-stone-400 font-medium max-w-xs leading-relaxed">
                    Select any promotional slide from the list to update its details, modify visual gradients, or customize links. Changes instantly synchronize.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab Contents: Coupons */}
        {activeAdminTab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Side: Coupons List (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-col">
                <h3 className="text-xs font-extrabold text-stone-800 uppercase tracking-wider">Active Promo Codes & Coupons</h3>
                <p className="text-[10px] text-stone-400 font-medium">Boutique discount codes available for customers to enter during checkout.</p>
              </div>

              <div className="bg-white border border-stone-100 rounded-3xl overflow-hidden shadow-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-stone-50 border-b border-stone-100 text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider">
                      <th className="p-4">Coupon Code</th>
                      <th className="p-4">Discount</th>
                      <th className="p-4">Description</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-50 text-xs">
                    {coupons.map((coupon) => (
                      <tr key={coupon.code} className="hover:bg-stone-50/50 transition-colors">
                        <td className="p-4 font-bold">
                          <span className="font-mono bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md text-xs border border-indigo-100">
                            {coupon.code}
                          </span>
                        </td>
                        <td className="p-4 font-extrabold text-indigo-600 text-xs">
                          {coupon.fixedUnitPrice !== undefined
                            ? `₹${coupon.fixedUnitPrice} / product`
                            : coupon.discount > 0
                              ? `${(coupon.discount * 100).toFixed(0)}% Off`
                              : 'Free Delivery'}
                        </td>
                        <td className="p-4 text-stone-500 font-medium max-w-xs truncate">{coupon.description}</td>
                        <td className="p-4">
                          <button
                            onClick={() => handleToggleCoupon(coupon.code, coupon.isActive)}
                            className={`px-2 py-0.5 text-[9px] font-extrabold rounded-full uppercase tracking-wider cursor-pointer ${
                              coupon.isActive 
                                ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' 
                                : 'bg-rose-50 text-rose-500 hover:bg-rose-100'
                            }`}
                          >
                            {coupon.isActive ? 'Active' : 'Suspended'}
                          </button>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleDeleteCoupon(coupon.code)}
                            className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                            title="Purge Coupon"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Side: Add Coupon Form (5 cols) */}
            <div className="lg:col-span-5">
              <form onSubmit={handleAddCoupon} className="bg-white border border-stone-100 rounded-3xl p-5 shadow-xs space-y-4">
                <div className="flex items-center gap-2 border-b border-stone-50 pb-3">
                  <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Percent className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="text-xs font-black text-stone-900 uppercase tracking-wider">Create New Campaign Code</h3>
                </div>

                <div className="space-y-3.5 text-left">
                  <div>
                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider px-1">Promo Coupon Code</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. SUMMERBLISS"
                      value={newCouponCode}
                      onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                      className="w-full mt-1 px-3 py-2.5 bg-stone-50/50 border border-stone-150 rounded-xl text-stone-900 text-xs font-mono font-bold focus:outline-hidden focus:border-indigo-500 tracking-wider"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider px-1">Discount Amount</label>
                    <select
                      value={newCouponDiscount}
                      onChange={(e) => setNewCouponDiscount(e.target.value)}
                      className="w-full mt-1 px-3 py-2.5 bg-stone-50/50 border border-stone-150 rounded-xl text-stone-900 text-xs font-semibold focus:outline-hidden focus:border-indigo-500 cursor-pointer"
                    >
                      <option value="5">5% Discount Offer</option>
                      <option value="10">10% Discount Offer</option>
                      <option value="15">15% Discount Offer</option>
                      <option value="20">20% Discount Offer</option>
                      <option value="25">25% Discount Offer</option>
                      <option value="30">30% Discount Offer</option>
                      <option value="40">40% Discount Offer</option>
                      <option value="50">50% Special Clearance</option>
                      <option value="fixed_2">₹2 Fixed Price per Product (+ Free Delivery)</option>
                      <option value="0">Free Delivery Promo (0% price cut)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider px-1">Boutique Description</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Save 20% on any floral purchase"
                      value={newCouponDesc}
                      onChange={(e) => setNewCouponDesc(e.target.value)}
                      className="w-full mt-1 px-3 py-2.5 bg-stone-50/50 border border-stone-150 rounded-xl text-stone-900 text-xs font-semibold focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5 mt-2"
                >
                  <PlusCircle className="w-4 h-4" />
                  Deploy Coupon Code
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Tab Contents: Analytics & System Logs */}
        {activeAdminTab === 'analytics' && (
          <div className="space-y-6">
            
            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Category Sales Chart (Dark UI matching image 1) */}
              <div className="bg-[#0f0f11] border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-4 text-left">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800 pb-3">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Sales per collection — units and revenue</h4>
                    <p className="text-[10px] text-neutral-400 font-medium">Breakdown of gross settle invoices (Paid status)</p>
                  </div>
                  {/* Legend matching first image */}
                  <div className="flex items-center gap-3.5 text-[10px] font-bold text-neutral-400 select-none shrink-0">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-xs bg-blue-600 shrink-0" />
                      <span>Revenue (₹)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-xs bg-[#2c2c2e] shrink-0" />
                      <span>Units sold</span>
                    </div>
                  </div>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={finalCollectionsData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }} barGap={6}>
                      <CartesianGrid stroke="#1c1c1e" vertical={false} strokeDasharray="0" />
                      <XAxis 
                        dataKey="name" 
                        stroke="#48484a" 
                        tickLine={false} 
                        tick={{ fontSize: 10, fill: '#8e8e93', fontWeight: 'semibold' }} 
                      />
                      <YAxis 
                        ticks={[0, 50000, 100000, 150000, 200000, 250000, 300000, 350000]} 
                        domain={[0, 350000]} 
                        stroke="#48484a" 
                        tickLine={false} 
                        axisLine={false} 
                        tickFormatter={(val) => val === 0 ? '₹0' : `₹${val / 1000}k`} 
                        tick={{ fontSize: 10, fill: '#8e8e93', fontWeight: 'medium' }} 
                      />
                      <Tooltip 
                        cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }}
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            return (
                              <div className="bg-[#1c1c1e] border border-neutral-800 p-3.5 rounded-xl shadow-xl text-[11px] space-y-1.5 text-left">
                                <p className="font-bold text-white text-xs">{data.name}</p>
                                <div className="space-y-1 font-semibold">
                                  <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: data.color }} />
                                    <span className="text-neutral-400">Revenue:</span>
                                    <span className="text-white font-mono">₹{data.revenue.toLocaleString()}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-neutral-500" />
                                    <span className="text-neutral-400">Units sold:</span>
                                    <span className="text-white font-mono">{data.unitsSold}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                                    <span className="text-neutral-400">Avg price:</span>
                                    <span className="text-indigo-300 font-mono">₹{data.avgPrice}</span>
                                  </div>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }} 
                      />
                      <Bar dataKey="revenue" radius={[3, 3, 0, 0]} maxBarSize={22}>
                        {finalCollectionsData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                      <Bar dataKey="unitsScaled" fill="#2c2c2e" radius={[3, 3, 0, 0]} maxBarSize={22} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Revenue Over Time Chart (Dark UI) */}
              <div className="bg-[#0f0f11] border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-4 text-left">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Gross Settlement Revenue Trend</h4>
                  <p className="text-[10px] text-neutral-400 font-medium">Visualizing transaction trend values over time (Last 7 Days)</p>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartDataRevenueOverTime} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid stroke="#1c1c1e" vertical={false} strokeDasharray="0" />
                      <XAxis 
                        dataKey="date" 
                        stroke="#48484a" 
                        tickLine={false} 
                        tick={{ fontSize: 10, fill: '#8e8e93', fontWeight: 'semibold' }} 
                      />
                      <YAxis 
                        stroke="#48484a" 
                        tickLine={false} 
                        axisLine={false} 
                        tickFormatter={(val) => `₹${val}`}
                        tick={{ fontSize: 10, fill: '#8e8e93', fontWeight: 'medium' }} 
                      />
                      <Tooltip 
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-[#1c1c1e] border border-neutral-800 p-3 rounded-xl shadow-xl text-[11px] text-left">
                                <p className="text-neutral-400 font-medium">{payload[0].payload.date}</p>
                                <p className="font-bold text-rose-400 mt-0.5">Revenue: <span className="font-mono text-white">₹{payload[0].value?.toLocaleString()}</span></p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="#f43f5e" 
                        strokeWidth={2.5} 
                        dot={{ r: 4, stroke: '#f43f5e', strokeWidth: 2, fill: '#0f0f11' }} 
                        activeDot={{ r: 6, stroke: '#ffffff', strokeWidth: 2, fill: '#f43f5e' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Collection Details Section (Screenshot 2) */}
            <div className="bg-[#0f0f11] border border-neutral-800 rounded-3xl p-6 shadow-xl text-left space-y-4">
              <div className="border-b border-neutral-800 pb-4">
                <h4 className="text-[10px] font-extrabold text-[#8e8e93] uppercase tracking-widest">Collection Details</h4>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[650px]">
                  <thead>
                    <tr className="border-b border-neutral-800 text-[10px] font-extrabold text-[#8e8e93] uppercase tracking-wider select-none">
                      <th className="pb-3 text-left">Collection</th>
                      <th className="pb-3 text-right">Units sold</th>
                      <th className="pb-3 text-right">Revenue</th>
                      <th className="pb-3 text-right">Avg price/item</th>
                      <th className="pb-3 text-left pl-6">Share of sales</th>
                      <th className="pb-3 text-right">vs last month</th>
                    </tr>
                  </thead>
                  <tbody>
                    {finalCollectionsData.map((item) => (
                      <tr key={item.id} className="border-b border-neutral-800/55 last:border-b-0 hover:bg-neutral-900/40 transition-all">
                        {/* Collection Name with custom color dot */}
                        <td className="py-4 text-left flex items-center gap-3">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0 animate-pulse" style={{ backgroundColor: item.color }} />
                          <span className="text-xs font-bold text-white">{item.name}</span>
                        </td>
                        {/* Units sold */}
                        <td className="py-4 text-right text-xs font-bold text-white font-mono">
                          {item.unitsSold.toLocaleString()}
                        </td>
                        {/* Revenue */}
                        <td className="py-4 text-right text-xs font-bold text-white font-mono">
                          ₹{(item.revenue / 1000).toFixed(0)}k
                        </td>
                        {/* Avg Price */}
                        <td className="py-4 text-right text-xs font-bold text-white font-mono">
                          ₹{item.avgPrice.toLocaleString()}
                        </td>
                        {/* Share of sales with custom horizontal progress bar */}
                        <td className="py-4 text-left pl-6">
                          <div className="flex items-center gap-3">
                            <div className="w-24 bg-neutral-800 h-1.5 rounded-full overflow-hidden shrink-0">
                              <div 
                                className="h-full rounded-full transition-all duration-500" 
                                style={{ width: `${item.shareOfSales}%`, backgroundColor: item.color }}
                              />
                            </div>
                            <span className="text-xs font-bold text-white font-mono">{item.shareOfSales}%</span>
                          </div>
                        </td>
                        {/* vs Last Month (trend arrow and color) */}
                        <td className="py-4 text-right font-mono text-xs font-bold">
                          <span className={item.trend > 0 ? 'text-emerald-400 inline-flex items-center gap-1' : 'text-rose-500 inline-flex items-center gap-1'}>
                            {item.trend > 0 ? '▲' : '▼'} {Math.abs(item.trend)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Audit Logs */}
            <div className="bg-white border border-stone-100 rounded-3xl p-5 shadow-xs space-y-4 text-left">
              <div className="flex items-center justify-between border-b border-stone-50 pb-3">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-600" />
                  <h4 className="text-xs font-extrabold text-stone-800 uppercase tracking-wider">Security & Operation Audit Logs</h4>
                </div>
                <button
                  onClick={() => setAdminLogs([
                    { id: Date.now().toString(), time: new Date().toTimeString().split(' ')[0], action: 'Refreshed platform audit registers.', user: user.displayName || 'Administrator' }
                  ])}
                  className="text-[10px] font-bold text-stone-400 hover:text-stone-700 flex items-center gap-1 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Clear Audit Session
                </button>
              </div>

              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {adminLogs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3.5 p-3 rounded-xl hover:bg-stone-50/70 transition-all border border-transparent hover:border-stone-100/50">
                    <div className="p-1 bg-stone-100 text-stone-500 rounded-lg shrink-0 mt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-stone-800 leading-relaxed">{log.action}</p>
                      <div className="flex items-center gap-2.5 mt-1.5 text-[9px] font-bold text-stone-400">
                        <span className="font-mono bg-stone-100 px-1 py-0.5 rounded-sm">{log.time}</span>
                        <span>•</span>
                        <span>Operator: <strong className="text-stone-600">{log.user}</strong></span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab Contents: SEO Settings */}
        {activeAdminTab === 'seo' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
            
            {/* Left Side: Forms (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Form Card */}
              <div className="bg-white border border-stone-100 rounded-3xl p-5 md:p-6 shadow-xs space-y-6">
                <div>
                  <h3 className="font-sans font-extrabold text-sm text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-indigo-600" />
                    Configure Search Engine & Meta Tags
                  </h3>
                  <p className="text-[10px] text-stone-400 font-medium">
                    Modify the live meta attributes, tags, and browser titles below. Changes deploy instantly to document DOM.
                  </p>
                </div>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  setSeoSettings({
                    metaTitle: localMetaTitle,
                    metaDescription: localMetaDescription,
                    metaKeywords: localMetaKeywords,
                    ogTitle: localOgTitle,
                    ogDescription: localOgDescription,
                    ogImage: localOgImage,
                    ogUrl: localOgUrl,
                    twitterCard: localTwitterCard,
                  });
                  addLog(`Updated global SEO settings: "${localMetaTitle}"`);
                  alert("SEO Settings updated and applied to page DOM successfully!");
                }} className="space-y-4">
                  
                  {/* Basic Metadata */}
                  <div className="border-b border-stone-100 pb-4">
                    <h4 className="text-[11px] font-mono font-bold text-stone-400 uppercase tracking-widest mb-3">
                      1. Primary Search Engine Tags
                    </h4>
                    
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[10px] font-bold text-stone-600 uppercase tracking-wider">
                            Browser Title tag (&lt;title&gt;)
                          </label>
                          <span className={`text-[10px] font-semibold ${
                            localMetaTitle.length >= 50 && localMetaTitle.length <= 60 
                              ? 'text-emerald-600' 
                              : 'text-stone-400'
                          }`}>
                            {localMetaTitle.length} / 60 chars (Recommended: 50-60)
                          </span>
                        </div>
                        <input
                          type="text"
                          value={localMetaTitle}
                          onChange={(e) => setLocalMetaTitle(e.target.value)}
                          placeholder="e.g. Skylark Store - Aesthetic Fashion"
                          className="w-full px-3 py-2 text-xs border border-stone-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl outline-hidden bg-stone-50 font-medium"
                          required
                        />
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[10px] font-bold text-stone-600 uppercase tracking-wider">
                            Meta Description tag
                          </label>
                          <span className={`text-[10px] font-semibold ${
                            localMetaDescription.length >= 120 && localMetaDescription.length <= 160 
                              ? 'text-emerald-600' 
                              : 'text-stone-400'
                          }`}>
                            {localMetaDescription.length} / 160 chars (Recommended: 120-160)
                          </span>
                        </div>
                        <textarea
                          rows={3}
                          value={localMetaDescription}
                          onChange={(e) => setLocalMetaDescription(e.target.value)}
                          placeholder="A brief summary describing your boutique marketplace..."
                          className="w-full px-3 py-2 text-xs border border-stone-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl outline-hidden bg-stone-50 font-medium"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                          Meta Keywords (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={localMetaKeywords}
                          onChange={(e) => setLocalMetaKeywords(e.target.value)}
                          placeholder="e.g. fashion, gifts, boutique, aesthetic"
                          className="w-full px-3 py-2 text-xs border border-stone-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl outline-hidden bg-stone-50 font-medium"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Open Graph Social Tags */}
                  <div className="border-b border-stone-100 pb-4">
                    <h4 className="text-[11px] font-mono font-bold text-stone-400 uppercase tracking-widest mb-3">
                      2. Open Graph & Social Media Tags
                    </h4>

                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[10px] font-bold text-stone-600 uppercase tracking-wider">
                            Social Share Title (og:title)
                          </label>
                          <span className="text-[9px] text-stone-400 font-mono">Defaults to Title if blank</span>
                        </div>
                        <input
                          type="text"
                          value={localOgTitle}
                          onChange={(e) => setLocalOgTitle(e.target.value)}
                          placeholder="e.g. Skylark: Curated Luxury Outfits"
                          className="w-full px-3 py-2 text-xs border border-stone-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl outline-hidden bg-stone-50 font-medium"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                          Social Share Description (og:description)
                        </label>
                        <textarea
                          rows={2}
                          value={localOgDescription}
                          onChange={(e) => setLocalOgDescription(e.target.value)}
                          placeholder="A tailored social share subtitle..."
                          className="w-full px-3 py-2 text-xs border border-stone-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl outline-hidden bg-stone-50 font-medium"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                          Social Preview Card Image URL (og:image)
                        </label>
                        <input
                          type="url"
                          value={localOgImage}
                          onChange={(e) => setLocalOgImage(e.target.value)}
                          placeholder="e.g. https://images.unsplash.com/..."
                          className="w-full px-3 py-2 text-xs border border-stone-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl outline-hidden bg-stone-50 font-medium"
                          required
                        />
                        <p className="text-[9px] text-stone-400 mt-1">Recommended aspect ratio: 1.91:1 (e.g., 1200x630px)</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                            Site URL (og:url)
                          </label>
                          <input
                            type="url"
                            value={localOgUrl}
                            onChange={(e) => setLocalOgUrl(e.target.value)}
                            className="w-full px-3 py-2 text-xs border border-stone-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl outline-hidden bg-stone-50 font-medium"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-stone-600 uppercase tracking-wider mb-1">
                            Twitter Card Size
                          </label>
                          <select
                            value={localTwitterCard}
                            onChange={(e) => setLocalTwitterCard(e.target.value as 'summary' | 'summary_large_image')}
                            className="w-full px-3 py-2 text-xs border border-stone-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl outline-hidden bg-stone-50 font-medium"
                          >
                            <option value="summary">Summary (Small thumbnail)</option>
                            <option value="summary_large_image">Summary with Large Image</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Form Action Controls */}
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setLocalMetaTitle(seoSettings.metaTitle);
                        setLocalMetaDescription(seoSettings.metaDescription);
                        setLocalMetaKeywords(seoSettings.metaKeywords);
                        setLocalOgTitle(seoSettings.ogTitle);
                        setLocalOgDescription(seoSettings.ogDescription);
                        setLocalOgImage(seoSettings.ogImage);
                        setLocalOgUrl(seoSettings.ogUrl);
                        setLocalTwitterCard(seoSettings.twitterCard);
                      }}
                      className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Revert Changes
                    </button>
                    
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Save className="w-4 h-4" /> Save & Update Live Tags
                    </button>
                  </div>
                </form>
              </div>

              {/* Raw HTML Output */}
              <div className="bg-white border border-stone-100 rounded-3xl p-5 md:p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-extrabold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Code className="w-4 h-4 text-emerald-600" />
                      Generated Source Code Header Snippet
                    </h4>
                    <p className="text-[10px] text-stone-400 font-medium">Raw &lt;head&gt; tags generated dynamically based on your config</p>
                  </div>
                  <button
                    onClick={() => {
                      const codeSnippet = `<!-- Primary Meta Tags -->\n<title>${localMetaTitle}</title>\n<meta name="title" content="${localMetaTitle}">\n<meta name="description" content="${localMetaDescription}">\n<meta name="keywords" content="${localMetaKeywords}">\n\n<!-- Open Graph / Facebook -->\n<meta property="og:type" content="website">\n<meta property="og:url" content="${localOgUrl}">\n<meta property="og:title" content="${localOgTitle}">\n<meta property="og:description" content="${localOgDescription}">\n<meta property="og:image" content="${localOgImage}">\n\n<!-- Twitter -->\n<meta name="twitter:card" content="${localTwitterCard}">\n<meta name="twitter:url" content="${localOgUrl}">\n<meta name="twitter:title" content="${localOgTitle}">\n<meta name="twitter:description" content="${localOgDescription}">\n<meta name="twitter:image" content="${localOgImage}">`;
                      navigator.clipboard.writeText(codeSnippet);
                      alert('Generated SEO tags copied to clipboard!');
                    }}
                    className="text-[10px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg border border-indigo-100 cursor-pointer transition-all"
                  >
                    Copy Snippet
                  </button>
                </div>

                <div className="bg-stone-900 rounded-2xl p-4 overflow-x-auto text-left">
                  <pre className="text-[10px] font-mono text-stone-300 leading-relaxed whitespace-pre select-all">
                    {`<!-- Primary Meta Tags -->
<title>${localMetaTitle}</title>
<meta name="title" content="${localMetaTitle}">
<meta name="description" content="${localMetaDescription}">
<meta name="keywords" content="${localMetaKeywords}">

<!-- Open Graph / Facebook -->
<meta property="og:type" content="website">
<meta property="og:url" content="${localOgUrl}">
<meta property="og:title" content="${localOgTitle}">
<meta property="og:description" content="${localOgDescription}">
<meta property="og:image" content="${localOgImage}">

<!-- Twitter -->
<meta name="twitter:card" content="${localTwitterCard}">
<meta name="twitter:url" content="${localOgUrl}">
<meta name="twitter:title" content="${localOgTitle}">
<meta name="twitter:description" content="${localOgDescription}">
<meta name="twitter:image" content="${localOgImage}">`}
                  </pre>
                </div>
              </div>

            </div>

            {/* Right Side: Previews & Audits (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Google Snippet Search Preview */}
              <div className="bg-white border border-stone-100 rounded-3xl p-5 shadow-xs space-y-4">
                <div>
                  <h4 className="text-xs font-extrabold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Search className="w-4 h-4 text-blue-600" />
                    Google Search Engine Snippet
                  </h4>
                  <p className="text-[10px] text-stone-400 font-medium">Visualizing desktop search engine appearance</p>
                </div>

                <div className="border border-stone-100 rounded-2xl p-4 bg-stone-50 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-white border border-stone-200 rounded-full flex items-center justify-center text-xs font-bold text-stone-500">
                      S
                    </div>
                    <div className="text-[10px] font-medium text-stone-500 leading-none">
                      <div className="text-stone-800 font-bold">Skylark Store</div>
                      <div className="text-stone-400 font-mono mt-0.5 truncate max-w-xs">{localOgUrl}</div>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <h5 className="text-sm font-semibold text-[#1a0dab] hover:underline cursor-pointer leading-tight line-clamp-1">
                      {localMetaTitle}
                    </h5>
                    <p className="text-[11px] text-[#4d5156] leading-relaxed line-clamp-2">
                      {localMetaDescription || 'No description meta tag provided yet. Supply a customized summary details description under basic configuration to preview the real-time search engine representation.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Social Media Preview Card (Facebook style) */}
              <div className="bg-white border border-stone-100 rounded-3xl p-5 shadow-xs space-y-4">
                <div>
                  <h4 className="text-xs font-extrabold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                    <ExternalLink className="w-4 h-4 text-rose-500" />
                    Social Share Card Feed
                  </h4>
                  <p className="text-[10px] text-stone-400 font-medium">Facebook &amp; LinkedIn rich interactive link card</p>
                </div>

                <div className="border border-stone-150 rounded-2xl overflow-hidden bg-stone-50 shadow-sm">
                  {/* Aspect Ratio Image Container */}
                  <div className="relative aspect-[1.91/1] w-full bg-stone-100 overflow-hidden border-b border-stone-150">
                    {localOgImage ? (
                      <img
                        src={localOgImage}
                        alt="Social Share Graphic"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-stone-400">
                        <Globe className="w-10 h-10 stroke-[1.2]" />
                        <span className="text-[10px] font-bold mt-2 uppercase tracking-wider">No Image URL Configured</span>
                      </div>
                    )}
                    <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 bg-black/70 text-white font-mono text-[8px] rounded-sm">
                      1.91 : 1
                    </span>
                  </div>

                  <div className="p-3.5 space-y-1.5 text-left bg-white">
                    <span className="text-[9px] font-mono font-bold text-stone-400 uppercase tracking-wider font-semibold">
                      {localOgUrl ? new URL(localOgUrl).hostname : 'skylarkstore.com'}
                    </span>
                    <h5 className="text-[12px] font-bold text-stone-900 leading-tight line-clamp-1">
                      {localOgTitle || localMetaTitle}
                    </h5>
                    <p className="text-[10px] text-stone-500 leading-normal line-clamp-2">
                      {localOgDescription || localMetaDescription}
                    </p>
                  </div>
                </div>
              </div>

              {/* SEO Content Audit checklist */}
              <div className="bg-white border border-stone-100 rounded-3xl p-5 shadow-xs space-y-4">
                <div>
                  <h4 className="text-xs font-extrabold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4 text-emerald-600" />
                    On-Page SEO Tag Health Audit
                  </h4>
                  <p className="text-[10px] text-stone-400 font-medium">Automatic verification and structural checklist logs</p>
                </div>

                <div className="space-y-3">
                  {/* Title length check */}
                  <div className="flex items-start gap-3 p-2.5 rounded-xl bg-stone-50 border border-stone-100/50">
                    {localMetaTitle.length >= 50 && localMetaTitle.length <= 60 ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h5 className="text-[11px] font-bold text-stone-800">Title Tag Length</h5>
                      <p className="text-[10px] text-stone-500 mt-0.5 leading-normal">
                        Current length is <span className="font-bold">{localMetaTitle.length} characters</span>. Optimum length is 50-60 characters for complete display without truncation.
                      </p>
                    </div>
                  </div>

                  {/* Description length check */}
                  <div className="flex items-start gap-3 p-2.5 rounded-xl bg-stone-50 border border-stone-100/50">
                    {localMetaDescription.length >= 120 && localMetaDescription.length <= 160 ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h5 className="text-[11px] font-bold text-stone-800">Description Tag Length</h5>
                      <p className="text-[10px] text-stone-500 mt-0.5 leading-normal">
                        Current length is <span className="font-bold">{localMetaDescription.length} characters</span>. Optimum length is 120-160 characters to optimize Google search result snippets.
                      </p>
                    </div>
                  </div>

                  {/* Keywords presence check */}
                  <div className="flex items-start gap-3 p-2.5 rounded-xl bg-stone-50 border border-stone-100/50">
                    {localMetaKeywords.trim().split(',').filter(Boolean).length >= 3 ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h5 className="text-[11px] font-bold text-stone-800">SEO Keywords Count</h5>
                      <p className="text-[10px] text-stone-500 mt-0.5 leading-normal">
                        Current keyword tags contain <span className="font-bold">{localMetaKeywords.trim().split(',').filter(Boolean).length} tags</span>. Having 3 to 10 targeted keyword variations supports indexing semantics.
                      </p>
                    </div>
                  </div>

                  {/* OG Image validation check */}
                  <div className="flex items-start gap-3 p-2.5 rounded-xl bg-stone-50 border border-stone-100/50">
                    {localOgImage.startsWith('http://') || localOgImage.startsWith('https://') ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h5 className="text-[11px] font-bold text-stone-800">Open Graph Preview Image</h5>
                      <p className="text-[10px] text-stone-500 mt-0.5 leading-normal">
                        {localOgImage.startsWith('http://') || localOgImage.startsWith('https://') ? (
                          <span className="text-emerald-700 font-medium">Valid absolute URL defined. Looks great in messenger apps and social posts.</span>
                        ) : (
                          <span className="text-rose-600 font-medium">Warning: Image URL must be an absolute URL starting with http:// or https:// to render correctly.</span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Tab Contents: Notifier / Broadcasts */}
        {activeAdminTab === 'notifier' && (
          <div className="space-y-6">
            {/* Header intro card */}
            <div className="bg-gradient-to-r from-indigo-900 via-stone-900 to-purple-950 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="relative z-10 space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/20 border border-indigo-400/30 rounded-full text-indigo-300 text-xs font-bold uppercase tracking-wider">
                  <Megaphone className="w-3.5 h-3.5" />
                  Merchant Broadcast Center
                </div>
                <h3 className="text-xl md:text-2xl font-black tracking-tight text-white">
                  Send Real-Time Notifications
                </h3>
                <p className="text-xs md:text-sm text-stone-300 max-w-2xl font-medium leading-relaxed">
                  Compose instant notifications and send them directly to all seller portals or customers in real time.
                </p>
              </div>
            </div>

            {/* Notification Form & History Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Form (7 cols) */}
              <div className="lg:col-span-7 bg-white border border-stone-150 rounded-3xl p-6 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl">
                      <Send className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <div>
                      <h4 className="font-sans font-extrabold text-stone-900 text-sm">Compose Announcement</h4>
                      <p className="text-[10px] text-stone-400 font-medium">Delivered instantly to active dashboards</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                    Live Broadcast
                  </span>
                </div>

                {/* Success Toast Banner */}
                {notifSuccessToast && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center justify-between text-xs font-bold animate-fade-in">
                    <div className="flex items-center gap-2">
                      <CheckCheck className="w-4 h-4 text-emerald-600" />
                      <span>{notifSuccessToast}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotifSuccessToast(null)}
                      className="text-emerald-500 hover:text-emerald-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <form onSubmit={handleSendBroadcast} className="space-y-4">
                  {/* Target Audience */}
                  <div>
                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1.5 px-1">
                      Target Audience
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setTargetAudience('seller')}
                        className={`p-3 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center gap-1 cursor-pointer ${
                          targetAudience === 'seller'
                            ? 'bg-indigo-50/80 border-indigo-600 text-indigo-900 ring-2 ring-indigo-500/10'
                            : 'bg-stone-50/50 border-stone-150 text-stone-600 hover:bg-stone-100'
                        }`}
                      >
                        <Briefcase className="w-4 h-4 text-indigo-600" />
                        <span>All Sellers</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setTargetAudience('customer')}
                        className={`p-3 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center gap-1 cursor-pointer ${
                          targetAudience === 'customer'
                            ? 'bg-indigo-50/80 border-indigo-600 text-indigo-900 ring-2 ring-indigo-500/10'
                            : 'bg-stone-50/50 border-stone-150 text-stone-600 hover:bg-stone-100'
                        }`}
                      >
                        <Users className="w-4 h-4 text-indigo-600" />
                        <span>All Customers</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setTargetAudience('all')}
                        className={`p-3 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center gap-1 cursor-pointer ${
                          targetAudience === 'all'
                            ? 'bg-indigo-50/80 border-indigo-600 text-indigo-900 ring-2 ring-indigo-500/10'
                            : 'bg-stone-50/50 border-stone-150 text-stone-600 hover:bg-stone-100'
                        }`}
                      >
                        <Globe className="w-4 h-4 text-indigo-600" />
                        <span>Everyone (All)</span>
                      </button>
                    </div>
                  </div>

                  {/* Title / Heading */}
                  <div>
                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1 px-1">
                      Notification Heading / Subject
                    </label>
                    <input
                      type="text"
                      value={notifTitle}
                      onChange={(e) => setNotifTitle(e.target.value)}
                      placeholder="e.g. Important Inventory Update"
                      required
                      className="w-full px-3.5 py-2.5 bg-stone-50/50 border border-stone-150 rounded-xl text-stone-900 text-xs font-semibold focus:outline-hidden focus:border-indigo-600"
                    />
                  </div>

                  {/* Message Body */}
                  <div>
                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1 px-1">
                      Announcement Text
                    </label>
                    <textarea
                      value={notifMessage}
                      onChange={(e) => setNotifMessage(e.target.value)}
                      rows={4}
                      placeholder="Write your notice here... e.g., Dear Sellers, please ensure all pending orders are updated before 5:00 PM."
                      required
                      className="w-full px-3.5 py-2.5 bg-stone-50/50 border border-stone-150 rounded-xl text-stone-900 text-xs font-medium focus:outline-hidden focus:border-indigo-600 resize-none leading-relaxed"
                    />
                  </div>

                  {/* Submit Action */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSendingNotif || !notifMessage.trim()}
                      className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                      {isSendingNotif ? 'Publishing Broadcast...' : 'Notify > To All Sellers'}
                    </button>
                  </div>
                </form>
              </div>

              {/* History / Recent Alerts Log (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white border border-stone-150 rounded-3xl p-5 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <h4 className="font-sans font-extrabold text-stone-900 text-xs uppercase tracking-wider flex items-center gap-2">
                      <BellRing className="w-4 h-4 text-indigo-600" />
                      Recent Sent Broadcasts ({sentNotifications.length})
                    </h4>
                  </div>

                  <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                    {sentNotifications.length === 0 ? (
                      <div className="p-8 text-center text-stone-400 text-xs flex flex-col items-center justify-center gap-2">
                        <Megaphone className="w-8 h-8 text-stone-200 stroke-1" />
                        <p className="font-semibold text-stone-500">No broadcasts sent yet.</p>
                        <p className="text-[10px] text-stone-400">Compose an announcement above and click &quot;Notify &gt; To All&quot;.</p>
                      </div>
                    ) : (
                      sentNotifications.map((notif) => (
                        <div
                          key={notif.id}
                          className="p-3.5 bg-stone-50/80 border border-stone-150/80 rounded-2xl space-y-2 relative group transition-all hover:bg-stone-50"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 text-[9px] font-black rounded-full uppercase tracking-wider">
                              {notif.recipientRole === 'seller' ? 'To Sellers' : notif.recipientRole === 'customer' ? 'To Customers' : 'To Everyone'}
                            </span>
                            <div className="flex items-center gap-1">
                              <span className="text-[9px] font-mono text-stone-400 font-bold">
                                {notif.createdAt ? new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : notif.date}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDeleteBroadcast(notif.id)}
                                className="p-1 text-stone-300 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                                title="Delete broadcast"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div>
                            <h5 className="text-xs font-bold text-stone-900">{notif.title || 'Announcement'}</h5>
                            <p className="text-[11px] text-stone-600 font-medium leading-relaxed mt-0.5 whitespace-pre-wrap">
                              {notif.text}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
