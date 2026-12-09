import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Command,
  RefreshCw,
  Heart,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ShoppingBag,
  Star,
  Play,
  Pause,
  ArrowRight,
  Gift,
  X,
  Volume2,
  VolumeX,
  Plus,
  Minus,
  Menu,
  MessageSquare,
  Check,
  CheckCircle,
  ThumbsUp,
  ThumbsDown,
  Edit3,
  AlertCircle,
  AlertTriangle,
  Zap,
  Share2,
  User,
  MapPin,
  Phone,
  Mail,
  Award,
  Clock,
  Tag,
  TrendingUp,
  Truck,
  Package,
  FileText,
  Printer,
  Receipt,
  Grid,
  Upload,
  Trash2,
  Settings
} from 'lucide-react';
import { Product, CartItem, Order, ProductReview, PromoSlide, Coupon, UserProfile, SavedAddressProfile } from '../types';
import SellerChatView from './SellerChatView';
import CartCheckoutView from './CartCheckoutView';
import { db } from '../firebase';
import { collection, doc, setDoc, getDoc, onSnapshot, deleteDoc } from 'firebase/firestore';

interface CustomerViewProps {
  products: Product[];
  isLoadingProducts?: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  onOpenProductDetail: (product: Product) => void;
  selectedProductForModal: Product | null;
  setSelectedProductForModal: (product: Product | null) => void;
  isDarkMode: boolean;
  orders: Order[];
  setOrders?: React.Dispatch<React.SetStateAction<Order[]>>;
  wishlist: string[];
  setWishlist: React.Dispatch<React.SetStateAction<string[]>>;
  onToggleSidebar: () => void;
  onToggleCart: () => void;
  onCheckoutSuccess: (details?: any) => void;
  reviews: ProductReview[];
  onAddReview: (review: Omit<ProductReview, 'id' | 'date'>) => void;
  promoSlides: PromoSlide[];
  coupons: Coupon[];
  user: UserProfile | null;
  onUpdateProfile?: (updated: UserProfile) => void;
  onRefreshProducts?: () => Promise<void>;
}

export default function CustomerView({
  products,
  isLoadingProducts = false,
  activeTab,
  setActiveTab,
  cart,
  setCart,
  onOpenProductDetail,
  selectedProductForModal,
  setSelectedProductForModal,
  isDarkMode,
  orders,
  setOrders,
  wishlist,
  setWishlist,
  onToggleSidebar,
  onToggleCart,
  onCheckoutSuccess,
  reviews,
  onAddReview,
  promoSlides,
  coupons,
  user,
  onUpdateProfile,
  onRefreshProducts
}: CustomerViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Clothing' | 'Gifts' | 'Bouquets' | 'Aesthetic'>('All');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const renderSkeletonGrid = (count: number = 4) => (
    Array.from({ length: count }).map((_, i) => (
      <div key={`skeleton-${i}`} className="bg-white border border-stone-100 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs animate-pulse flex flex-col group text-left">
        <div className="relative h-28 sm:h-52 bg-stone-200 overflow-hidden shrink-0"></div>
        <div className="p-2 sm:p-3 sm:pb-4 space-y-1 sm:space-y-1.5 flex flex-col flex-1">
          <div className="h-3 sm:h-4 bg-stone-200 rounded w-3/4 mb-1"></div>
          <div className="h-3 sm:h-4 bg-stone-200 rounded w-1/4"></div>
        </div>
      </div>
    ))
  );

  // Custom confirmation modal state
  const [customerConfirmModal, setCustomerConfirmModal] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  // Shortcut Cmd+K / Ctrl+K to focus search bar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const activeInput = document.querySelector('.js-search-container:not(.hidden) .js-search-input') as HTMLInputElement | null;
        activeInput?.focus();
        setIsSearchFocused(true);
      } else if (e.key === 'Escape' && isSearchFocused) {
        setIsSearchFocused(false);
        const activeInput = document.querySelector('.js-search-container:not(.hidden) .js-search-input') as HTMLInputElement | null;
        activeInput?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchFocused]);

  // Click-outside listener for live search overlay
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.js-search-container')) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Pull to refresh states
  const [pullDistance, setPullDistance] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshCompleted, setRefreshCompleted] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const startYRef = useRef(0);
  const pullingActiveRef = useRef(false);

  const handlePullStart = (clientY: number) => {
    if (isRefreshing) return;
    const container = scrollContainerRef.current;
    if (container && container.scrollTop === 0) {
      startYRef.current = clientY;
      pullingActiveRef.current = true;
      setIsPulling(true);
      setRefreshCompleted(false);
    }
  };

  const handlePullMove = (clientY: number) => {
    if (!pullingActiveRef.current || isRefreshing) return;
    const currentY = clientY;
    const diff = currentY - startYRef.current;
    
    if (diff > 0) {
      const dampedDistance = Math.min(120, Math.pow(diff, 0.85));
      setPullDistance(dampedDistance);
    } else {
      setPullDistance(0);
    }
  };

  const handlePullEnd = async () => {
    if (!pullingActiveRef.current) return;
    pullingActiveRef.current = false;
    setIsPulling(false);

    if (pullDistance >= 65 && onRefreshProducts) {
      setIsRefreshing(true);
      setPullDistance(60); // Hold container in loading state
      try {
        await onRefreshProducts();
        setRefreshCompleted(true);
      } catch (e) {
        console.error(e);
      } finally {
        setTimeout(() => {
          setIsRefreshing(false);
          setPullDistance(0);
          setTimeout(() => setRefreshCompleted(false), 500);
        }, 1000);
      }
    } else {
      setPullDistance(0);
    }
  };

  const onTouchStart = (e: React.TouchEvent) => {
    handlePullStart(e.touches[0].clientY);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    handlePullMove(e.touches[0].clientY);
  };

  const onTouchEnd = () => {
    handlePullEnd();
  };

  const onMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    handlePullStart(e.clientY);
  };

  const onMouseMove = (e: React.MouseEvent) => {
    handlePullMove(e.clientY);
  };

  const onMouseUp = () => {
    handlePullEnd();
  };

  // Profile editing local states
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editPhotoUrl, setEditPhotoUrl] = useState('');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [profileUpdateSuccess, setProfileUpdateSuccess] = useState<string | null>(null);
  const [profileUpdateError, setProfileUpdateError] = useState<string | null>(null);

  // Order detailed view local state
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState<Order | null>(null);

  // Address Management local state
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrFirstName, setAddrFirstName] = useState('');
  const [addrLastName, setAddrLastName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrEmail, setAddrEmail] = useState('');
  const [addrAddress, setAddrAddress] = useState('');
  const [addrApartment, setAddrApartment] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrZipCode, setAddrZipCode] = useState('');
  const [addrCountry, setAddrCountry] = useState('INDIA');
  const [addrIsDefault, setAddrIsDefault] = useState(false);

  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [addressSuccess, setAddressSuccess] = useState<string | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [deletingAddressId, setDeletingAddressId] = useState<string | null>(null);

  // Helper handlers for modals with history support
  const handleOpenOrderInvoice = (ord: Order) => {
    window.history.pushState({ tab: activeTab, overlay: 'invoice', orderId: ord.id }, '');
    setSelectedOrderForInvoice(ord);
  };

  const handleCloseOrderInvoice = () => {
    if (window.history.state?.overlay === 'invoice') {
      window.history.back();
    } else {
      setSelectedOrderForInvoice(null);
    }
  };

  const handleCloseAddressModal = () => {
    if (window.history.state?.overlay === 'address') {
      window.history.back();
    } else {
      setIsAddressModalOpen(false);
    }
  };

  const handleOpenAddAddress = () => {
    window.history.pushState({ tab: activeTab, overlay: 'address' }, '');
    setAddrFirstName('');
    setAddrLastName('');
    setAddrEmail(user?.email || '');
    setAddrPhone('');
    setAddrLabel((user?.savedAddresses?.length || 0) === 0 ? 'Home' : `Address ${(user?.savedAddresses?.length || 0) + 1}`);
    setAddrAddress('');
    setAddrApartment('');
    setAddrCity('');
    setAddrState('');
    setAddrZipCode('');
    setAddrCountry('INDIA');
    setAddrIsDefault((user?.savedAddresses?.length || 0) === 0);
    setEditingAddressId(null);
    setAddressError(null);
    setIsAddressModalOpen(true);
  };

  const handleOpenEditAddress = (profile: SavedAddressProfile) => {
    window.history.pushState({ tab: activeTab, overlay: 'address', addressId: profile.id }, '');
    setEditingAddressId(profile.id);
    setAddrLabel(profile.label || 'Home');
    setAddrFirstName(profile.firstName || '');
    setAddrLastName(profile.lastName || '');
    setAddrPhone(profile.phone || '');
    setAddrEmail(profile.email || '');
    setAddrAddress(profile.address || '');
    setAddrApartment(profile.apartment || '');
    setAddrCity(profile.city || '');
    setAddrState(profile.state || '');
    setAddrZipCode(profile.zipCode || '');
    setAddrCountry(profile.country || 'INDIA');
    
    const isFirst = (user?.savedAddresses || [])[0]?.id === profile.id;
    setAddrIsDefault(isFirst);
    setAddressError(null);
    setIsAddressModalOpen(true);
  };

  const handleSaveAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (
      !addrLabel.trim() ||
      !addrFirstName.trim() || 
      !addrLastName.trim() || 
      !addrPhone.trim() || 
      !addrEmail.trim() || 
      !addrAddress.trim() || 
      !addrApartment.trim() ||
      !addrCity.trim() || 
      !addrState.trim() || 
      !addrZipCode.trim() ||
      !addrCountry.trim()
    ) {
      setAddressError('Please fill out all required fields.');
      return;
    }

    setIsSavingAddress(true);
    setAddressError(null);

    try {
      const currentAddresses = user.savedAddresses || [];
      const newOrUpdatedProfile: SavedAddressProfile = {
        id: editingAddressId || Math.random().toString(36).substring(2, 9),
        label: addrLabel.trim() || 'Address',
        firstName: addrFirstName.trim(),
        lastName: addrLastName.trim(),
        phone: addrPhone.trim(),
        email: addrEmail.trim(),
        address: addrAddress.trim(),
        apartment: addrApartment.trim(),
        city: addrCity.trim(),
        state: addrState.trim(),
        zipCode: addrZipCode.trim(),
        country: addrCountry.trim() || 'INDIA'
      };

      let updatedList: SavedAddressProfile[] = [];
      if (editingAddressId) {
        updatedList = currentAddresses.map(p => p.id === editingAddressId ? newOrUpdatedProfile : p);
      } else {
        updatedList = [...currentAddresses, newOrUpdatedProfile];
      }

      if (addrIsDefault && updatedList.length > 1) {
        updatedList = [
          newOrUpdatedProfile,
          ...updatedList.filter(p => p.id !== newOrUpdatedProfile.id)
        ];
      }

      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, { savedAddresses: updatedList }, { merge: true });
      
      const updatedUser: UserProfile = {
        ...user,
        savedAddresses: updatedList,
        shippingAddress: {
          name: `${newOrUpdatedProfile.firstName} ${newOrUpdatedProfile.lastName}`,
          address: newOrUpdatedProfile.address,
          city: newOrUpdatedProfile.city,
          zipCode: newOrUpdatedProfile.zipCode,
          phone: newOrUpdatedProfile.phone
        }
      };

      onUpdateProfile?.(updatedUser);
      handleCloseAddressModal();
      setAddressSuccess(editingAddressId ? 'Shipping address updated successfully!' : 'New shipping address added successfully!');
      setTimeout(() => setAddressSuccess(null), 3500);
    } catch (err: any) {
      setAddressError(err.message || 'Failed to save address.');
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (profileId: string) => {
    if (!user) return;
    try {
      const currentAddresses = user.savedAddresses || [];
      const updatedList = currentAddresses.filter(p => p.id !== profileId);
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, { savedAddresses: updatedList }, { merge: true });
      onUpdateProfile?.({ ...user, savedAddresses: updatedList });
      setAddressSuccess('Address removed.');
      setTimeout(() => setAddressSuccess(null), 3000);
    } catch (err: any) {
      console.error('Delete address failed', err);
    } finally {
      setDeletingAddressId(null);
    }
  };

  const handleSetDefaultAddress = async (profileId: string) => {
    if (!user) return;
    try {
      const currentAddresses = user.savedAddresses || [];
      const selected = currentAddresses.find(p => p.id === profileId);
      if (!selected) return;

      const updatedList = [
        selected,
        ...currentAddresses.filter(p => p.id !== profileId)
      ];

      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, { savedAddresses: updatedList }, { merge: true });
      onUpdateProfile?.({ ...user, savedAddresses: updatedList });
      setAddressSuccess(`Set "${selected.label}" as default address.`);
      setTimeout(() => setAddressSuccess(null), 3000);
    } catch (err: any) {
      console.error('Set default failed', err);
    }
  };

  // Sync state with user prop
  useEffect(() => {
    if (user) {
      const nameParts = (user.displayName || '').trim().split(' ');
      setEditFirstName(nameParts[0] || '');
      setEditLastName(nameParts.slice(1).join(' ') || '');
      setEditPhotoUrl(user.photoUrl || '');
    } else {
      // Reset if logged out
      setEditFirstName('');
      setEditLastName('');
      setEditPhotoUrl('');
    }
  }, [user]);

  // Compress avatar photo to max 300x300 canvas to make Firestore saving instant (<20KB instead of 2MB)
  const compressAvatarImage = (base64Str: string, maxDim = 300, quality = 0.8): Promise<string> => {
    return new Promise((resolve) => {
      if (!base64Str || !base64Str.startsWith('data:image/')) {
        resolve(base64Str);
        return;
      }
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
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

  const handleUpdateProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsUpdatingProfile(true);
    setProfileUpdateSuccess(null);
    setProfileUpdateError(null);

    try {
      const userDocRef = doc(db, 'users', user.uid);
      
      // Ensure photo is compressed before sending to Firestore
      let processedPhotoUrl = editPhotoUrl.trim() || user.photoUrl || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80';
      if (processedPhotoUrl.startsWith('data:image/')) {
        processedPhotoUrl = await compressAvatarImage(processedPhotoUrl, 300, 0.8);
      }

      const fullName = `${editFirstName.trim()} ${editLastName.trim()}`.trim() || 'Aesthetic Explorer';

      const updatedData = {
        displayName: fullName,
        photoUrl: processedPhotoUrl
      };

      // Update Firestore document with merge option to preserve other fields
      await setDoc(userDocRef, updatedData, { merge: true });

      // Notify parent component to update state in real time
      if (onUpdateProfile) {
        onUpdateProfile({
          ...user,
          ...updatedData
        });
      }

      setProfileUpdateSuccess('✓ Profile updated successfully in secure database storage!');
      
      // Auto-clear success message after 4 seconds
      setTimeout(() => {
        setProfileUpdateSuccess(null);
      }, 4000);
    } catch (err: any) {
      console.error("Error saving profile changes:", err);
      setProfileUpdateError(`❌ Failed to save changes: ${err.message || 'Unknown error'}`);
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  // Post-purchase feedback states
  const [activeReviewForm, setActiveReviewForm] = useState<{ orderId: string; productId: string } | null>(null);
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackHoverRating, setFeedbackHoverRating] = useState<number | null>(null);
  const [feedbackText, setFeedbackText] = useState<string>('');
  const [feedbackRecommended, setFeedbackRecommended] = useState<boolean>(true);
  const [feedbackTags, setFeedbackTags] = useState<string[]>([]);
  const [feedbackIsAnonymous, setFeedbackIsAnonymous] = useState<boolean>(false);
  const [reviewSuccessMessage, setReviewSuccessMessage] = useState<string | null>(null);
  const [reviewAuthorName, setReviewAuthorName] = useState<string>('');
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);

  const handleOpenReviewForm = (orderId: string, productId: string, customerName?: string) => {
    window.history.pushState({ tab: activeTab, overlay: 'review', orderId, productId }, '');
    setActiveReviewForm({ orderId, productId });
    setFeedbackRating(5);
    setFeedbackHoverRating(null);
    setFeedbackText('');
    setFeedbackRecommended(true);
    setFeedbackTags([]);
    setFeedbackIsAnonymous(false);
    setReviewSuccessMessage(null);
    setReviewAuthorName(customerName || 'Verified Buyer');
  };

  const handleCloseReviewForm = () => {
    if (window.history.state?.overlay === 'review') {
      window.history.back();
    } else {
      setActiveReviewForm(null);
    }
  };
  
  // Review Filtering/Sorting States inside Product Details modal
  const [reviewFilterRating, setReviewFilterRating] = useState<number | 'All'>('All');
  const [reviewSortBy, setReviewSortBy] = useState<'newest' | 'highest' | 'lowest'>('newest');
  
  // Detail Modal internal States
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [giftNote, setGiftNote] = useState('');
  const [detailQty, setDetailQty] = useState(1);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [isVideoMode, setIsVideoMode] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);

  // Swipe support states
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;
    
    if (selectedProductForModal && selectedProductForModal.mediaUrls.length > 1) {
      if (isLeftSwipe) {
        setActiveMediaIndex((prev) => (prev < selectedProductForModal.mediaUrls.length - 1 ? prev + 1 : 0));
      } else if (isRightSwipe) {
        setActiveMediaIndex((prev) => (prev > 0 ? prev - 1 : selectedProductForModal.mediaUrls.length - 1));
      }
    }
  };

  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Share toast message state
  const [shareToastMessage, setShareToastMessage] = useState<string | null>(null);

  // Toggle product in Wishlist
  const toggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId) 
        : [...prev, productId]
    );
  };

  // Share Product Handler
  const handleShareProduct = (product: Product, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const shareText = `Check out this gorgeous ${product.title} on our Skylark Store! Price: ₹${product.price.toFixed(2)}`;
    const shareUrl = window.location.href;

    if (navigator.share) {
      navigator.share({
        title: product.title,
        text: shareText,
        url: shareUrl,
      }).catch((err) => console.log('Error sharing:', err));
    } else {
      navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      setShareToastMessage(`"${product.title}" link copied to clipboard!`);
      setTimeout(() => {
        setShareToastMessage(null);
      }, 3000);
    }
  };

  // Buy Now Handler
  const handleBuyNow = (product: Product | null) => {
    if (!product) return;
    const size = selectedSize || (product.variants.sizes ? product.variants.sizes[0] : undefined);
    const color = selectedColor || (product.variants.colors ? product.variants.colors[0] : undefined);
    const cartItemId = `${product.id}_${size || 'none'}_${color || 'none'}`;

    setCart(prev => {
      const exists = prev.find(item => item.id === cartItemId);
      if (exists) {
        return prev.map(item => item.id === cartItemId 
          ? { ...item, quantity: item.quantity + detailQty } 
          : item
        );
      } else {
        const newItem: CartItem = {
          id: cartItemId,
          product,
          quantity: detailQty,
          selectedSize: size,
          selectedColor: color,
          giftNote: product.variants.hasPersonalizedNote ? giftNote : undefined
        };
        return [...prev, newItem];
      }
    });

    // Close the product detail modal and reset state
    setSelectedProductForModal(null);
    setDetailQty(1);
    setGiftNote('');
    setSelectedSize('');
    setSelectedColor('');

    // Seamlessly navigate to Cart & Checkout view
    setActiveTab('cart-checkout');
  };

  // Promo Carousel State
  const [activeSlide, setActiveSlide] = useState(0);

  const activeSlides = promoSlides.filter(s => s.isActive);
  const currentSlide = activeSlides[activeSlide] || activeSlides[0] || promoSlides[0];
  const slidesCount = activeSlides.length || 1;

  const renderSlideIcon = (iconName: string, isDark: boolean) => {
    const className = `w-12 h-12 ${isDark ? 'text-white/20' : 'text-indigo-500/10'}`;
    switch (iconName) {
      case 'ShoppingBag': return <ShoppingBag className={className} />;
      case 'Gift': return <Gift className={className} />;
      case 'Tag': return <Tag className={className} />;
      case 'TrendingUp': return <TrendingUp className={className} />;
      case 'Sparkles':
      default:
        return <Sparkles className={className} />;
    }
  };

  const handleSlideAction = (slide: PromoSlide) => {
    if (slide.actionCategory) {
      setCategoryFilter(slide.actionCategory);
      setActiveTab('home');
    } else if (slide.actionTab) {
      setActiveTab(slide.actionTab);
    }
  };

  // Auto-rotate promo slides
  React.useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % slidesCount);
    }, 5000);
    return () => clearInterval(interval);
  }, [slidesCount]);

  const prevOrdersRef = useRef<Record<string, string>>({});
  const isFirstRender = useRef(true);
  const [localToast, setLocalToast] = useState<{
    id: string;
    order: Order;
    message: string;
    subtext: string;
  } | null>(null);

  // Monitor order placements and status changes in real time for in-app alert toast
  useEffect(() => {
    const currentOrdersMap: Record<string, string> = {};
    orders.forEach(ord => {
      currentOrdersMap[ord.id] = ord.orderStatus;
    });

    if (isFirstRender.current) {
      prevOrdersRef.current = currentOrdersMap;
      isFirstRender.current = false;
      return;
    }

    orders.forEach(async (ord) => {
      const prevStatus = prevOrdersRef.current[ord.id];
      const currentStatus = ord.orderStatus;
      const productNames = ord.productList?.map(i => i.title).join(', ') || 'Boutique Product';

      // 1. New Order Placed
      if (prevStatus === undefined) {
        setLocalToast({
          id: 'toast-placed-' + ord.id,
          order: ord,
          message: `Order Placed: ${productNames}`,
          subtext: `Order #${ord.id.slice(0, 8)} confirmed. Total: ₹${ord.totalAmount?.toLocaleString('en-IN') || ord.totalAmount}`
        });
      }
      // 2. Status Updated (e.g. Shipped, Delivered)
      else if (prevStatus !== currentStatus) {
        let notifTitle = `Order ${currentStatus}`;
        if (currentStatus === 'Shipped') {
          notifTitle = 'Order Shipped! 🚚';
        } else if (currentStatus === 'Delivered') {
          notifTitle = 'Order Delivered! 🎉';
        } else if (currentStatus === 'Accepted') {
          notifTitle = 'Order Accepted!';
        } else if (currentStatus === 'Packed') {
          notifTitle = 'Order Packed!';
        }

        setLocalToast({
          id: 'toast-status-' + Date.now() + '-' + ord.id,
          order: ord,
          message: notifTitle,
          subtext: `Order #${ord.id.slice(0, 8)} for "${productNames}" - ${currentStatus}`
        });
      }
    });

    prevOrdersRef.current = currentOrdersMap;
  }, [orders]);

  useEffect(() => {
    if (localToast) {
      const timer = setTimeout(() => {
        setLocalToast(null);
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [localToast]);

  // Profile Drawer State
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [customerProfile, setCustomerProfile] = useState({
    name: 'Aesthetic Explorer',
    email: '',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Felix&backgroundColor=f5f5f4',
    phone: '',
    address: '',
    points: 750,
    tier: 'Gold Boutique Member',
    memberSince: 'July 2024'
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');

  const handleOpenProfileDrawer = () => {
    window.history.pushState({ tab: activeTab, overlay: 'profile' }, '');
    setIsProfileOpen(true);
    setEditName(customerProfile.name);
    setEditPhone(customerProfile.phone);
    setEditAddress(customerProfile.address);
    setIsEditingProfile(false);
  };

  const handleCloseProfileDrawer = () => {
    if (window.history.state?.overlay === 'profile') {
      window.history.back();
    } else {
      setIsProfileOpen(false);
      setIsEditingProfile(false);
    }
  };

  // Popstate listener to close any local modals on mobile back navigation
  useEffect(() => {
    const handlePopState = () => {
      if (selectedOrderForInvoice) setSelectedOrderForInvoice(null);
      if (isProfileOpen) {
        setIsProfileOpen(false);
        setIsEditingProfile(false);
      }
      if (isAddressModalOpen) setIsAddressModalOpen(false);
      if (activeReviewForm) setActiveReviewForm(null);
      if (customerConfirmModal) setCustomerConfirmModal(null);
      if (isSearchFocused) setIsSearchFocused(false);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [selectedOrderForInvoice, isProfileOpen, isAddressModalOpen, activeReviewForm, customerConfirmModal, isSearchFocused]);

  // Sync profile details with user account & saved profiles
  React.useEffect(() => {
    if (user) {
      const savedList = user.savedAddresses || [];
      const firstProfile = savedList.length > 0 ? savedList[0] : null;

      const formattedAddress = firstProfile 
        ? `${firstProfile.firstName} ${firstProfile.lastName}, ${firstProfile.address}${firstProfile.apartment ? ', ' + firstProfile.apartment : ''}, ${firstProfile.city}, ${firstProfile.state} ${firstProfile.zipCode}`
        : '';
      const phoneVal = firstProfile ? firstProfile.phone : '';

      setCustomerProfile({
        name: user.displayName || 'Aesthetic Explorer',
        email: user.email || '',
        avatar: user.photoUrl || 'https://api.dicebear.com/7.x/bottts/svg?seed=Felix&backgroundColor=f5f5f4',
        phone: phoneVal,
        address: formattedAddress,
        points: 750,
        tier: 'Gold Boutique Member',
        memberSince: 'July 2024'
      });

      setEditName(user.displayName || 'Aesthetic Explorer');
      setEditPhone(phoneVal);
      setEditAddress(formattedAddress);
    } else {
      setCustomerProfile({
        name: 'Guest Customer',
        email: 'guest@example.com',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Felix&backgroundColor=f5f5f4',
        phone: '',
        address: '',
        points: 0,
        tier: 'Guest Member',
        memberSince: 'July 2024'
      });
      setEditName('Guest Customer');
      setEditPhone('');
      setEditAddress('');
    }
  }, [user]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomerProfile(prev => ({
      ...prev,
      name: editName,
      phone: editPhone,
      address: editAddress
    }));
    setIsEditingProfile(false);
    setShareToastMessage("Profile details updated successfully!");
    setTimeout(() => setShareToastMessage(null), 3000);
  };

  // Reset detail states and reviews filters when selectedProductForModal changes
  React.useEffect(() => {
    if (selectedProductForModal) {
      setSelectedSize(selectedProductForModal.variants.sizes?.[0] || '');
      setSelectedColor(selectedProductForModal.variants.colors?.[0] || '');
      setGiftNote('');
      setDetailQty(1);
      setActiveMediaIndex(0);
      setIsVideoMode(false);
      setReviewFilterRating('All');
      setReviewSortBy('newest');
    }
  }, [selectedProductForModal]);

  // Filter products based on search, categories, and tab parameters
  const filteredProducts = products.filter(p => {
    const matchCat = categoryFilter === 'All' || p.category === categoryFilter;
    const matchSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Deals tab shows products with an originalPrice or explicitly highlighted
    const matchDeals = activeTab !== 'deals' || p.originalPrice !== undefined || p.isHighlighted === true;
    
    // Best Sellers tab only shows products with rating >= 4.8
    const matchBest = activeTab !== 'best-sellers' || (p.rating && p.rating >= 4.8);

    return matchCat && matchSearch && matchDeals && matchBest;
  });

  // Sort products
  const getSortedProducts = () => {
    const list = [...filteredProducts];
    if (activeTab === 'new-arrivals') {
      return list.sort((a, b) => b.id.localeCompare(a.id));
    } else if (activeTab === 'best-sellers') {
      return list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    return list;
  };

  const sortedProducts = getSortedProducts();
  const bestDeals = sortedProducts.filter(p => p.originalPrice !== undefined || p.isHighlighted === true).slice(0, 4);
  const allProductsList = sortedProducts;

  // Add to cart from detail screen
  const handleAddToCart = (product: Product) => {
    const size = selectedSize || (product.variants.sizes ? product.variants.sizes[0] : undefined);
    const color = selectedColor || (product.variants.colors ? product.variants.colors[0] : undefined);
    
    const cartItemId = `${product.id}_${size || 'none'}_${color || 'none'}`;

    setCart(prev => {
      const exists = prev.find(item => item.id === cartItemId);
      if (exists) {
        return prev.map(item => item.id === cartItemId 
          ? { ...item, quantity: item.quantity + detailQty } 
          : item
        );
      } else {
        const newItem: CartItem = {
          id: cartItemId,
          product,
          quantity: detailQty,
          selectedSize: size,
          selectedColor: color,
          giftNote: product.variants.hasPersonalizedNote ? giftNote : undefined
        };
        return [...prev, newItem];
      }
    });

    // Reset details & close modal
    setSelectedProductForModal(null);
    setDetailQty(1);
    setGiftNote('');
    setSelectedSize('');
    setSelectedColor('');
  };

  const openDetailModal = (product: Product) => {
    setSelectedProductForModal(product);
    setSelectedSize(product.variants.sizes ? product.variants.sizes[0] : '');
    setSelectedColor(product.variants.colors ? product.variants.colors[0] : '');
    setDetailQty(1);
    setGiftNote('');
    setActiveMediaIndex(0);
    setIsVideoMode(false);
  };

  const toggleVideoPlay = () => {
    if (videoRef.current) {
      if (isVideoPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {});
      }
      setIsVideoPlaying(!isVideoPlaying);
    }
  };

  const isSearchPage = ['home', 'categories', 'deals', 'new-arrivals', 'best-sellers', 'all-products'].includes(activeTab);

  const getPageTitle = () => {
    switch (activeTab) {
      case 'wishlist': return 'Wishlist';
      case 'orders': return 'My Orders';
      case 'coupons': return 'Coupons';
      case 'addresses': return 'Addresses';
      case 'settings': return 'Account Settings';
      case 'collections': return 'Collections';
      case 'chat-seller': return 'Connect with Seller';
      case 'cart-checkout': return 'Checkout';
      case 'all-products': return 'All Products';
      default: return 'SKYLARK STORE';
    }
  };

  const getPageSubtitle = () => {
    return '';
  };

  const renderRichSearchBar = (containerClassName: string) => (
    <div className={`relative z-30 js-search-container ${containerClassName}`}>
      <div className={`relative flex items-center w-full bg-stone-100/70 hover:bg-stone-100 focus-within:bg-white border rounded-full transition-all duration-200 ${
        isSearchFocused 
          ? 'border-indigo-500 ring-4 ring-indigo-500/10 shadow-md bg-white' 
          : 'border-stone-200 hover:border-stone-300 shadow-2xs'
      }`}>
        {/* Search Icon */}
        <div className="pl-3.5 pr-2 flex items-center justify-center text-stone-400">
          <Search className={`w-4 h-4 transition-colors ${isSearchFocused ? 'text-indigo-600' : 'text-stone-400'}`} />
        </div>

        {/* Input Field */}
        <input
          type="text"
          placeholder="Search products, brands, categories..."
          value={searchQuery}
          onFocus={() => setIsSearchFocused(true)}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            if (!isSearchFocused) setIsSearchFocused(true);
          }}
          className="js-search-input w-full py-2 sm:py-2.5 pr-2 text-xs sm:text-sm font-medium text-stone-800 placeholder-stone-400 bg-transparent focus:outline-none"
        />

        {/* Clear Query Button */}
        {searchQuery && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              const activeInput = document.querySelector('.js-search-container:not(.hidden) .js-search-input') as HTMLInputElement | null;
              activeInput?.focus();
            }}
            className="p-1 mr-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 rounded-full transition-colors cursor-pointer shrink-0"
            title="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Keyboard shortcut hint pill */}
        <div className="pr-2 hidden lg:flex items-center gap-0.5 shrink-0">
          <div className="flex items-center gap-0.5 px-2 py-0.5 bg-stone-200/50 text-stone-400 rounded-full text-[9px] font-mono font-extrabold uppercase tracking-wider select-none border border-stone-200/60">
            <Command className="w-2.5 h-2.5" />
            <span>K</span>
          </div>
        </div>
      </div>

      {/* LIVE SEARCH RESULTS & SUGGESTIONS OVERLAY */}
      <AnimatePresence>
        {isSearchFocused && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full mt-2 bg-white border border-stone-200/90 rounded-2xl shadow-2xl z-50 overflow-hidden text-left"
          >
            {/* Quick Category Bar */}
            <div className="px-3.5 py-2.5 bg-stone-50/80 border-b border-stone-100 flex items-center justify-between text-xs gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-stone-400 flex items-center gap-1.5 shrink-0">
                <Sparkles className="w-3 h-3 text-amber-500 fill-amber-500" />
                Quick Filter
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {['All', 'Clothing', 'Gifts', 'Bouquets', 'Aesthetic'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(cat as any);
                      if (!['home', 'categories', 'deals'].includes(activeTab)) {
                        setActiveTab('categories');
                      }
                    }}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                      categoryFilter === cat
                        ? 'bg-indigo-600 text-white shadow-2xs'
                        : 'bg-stone-200/60 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {!searchQuery.trim() ? (
              /* Empty state: Top Boutique Picks */
              <div className="p-3.5 space-y-3 max-h-[380px] overflow-y-auto">
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-stone-400 mb-2 flex items-center justify-between px-1">
                    <span>Top Boutique Picks</span>
                    <span className="text-stone-400 font-medium">Quick Preview</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {products.slice(0, 4).map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setSelectedProductForModal(item);
                          setIsSearchFocused(false);
                        }}
                        className="p-2 rounded-xl bg-stone-50/70 hover:bg-indigo-50/50 border border-stone-100 hover:border-indigo-200 transition-all cursor-pointer flex items-center gap-2.5 group"
                      >
                        <img
                          src={item.mediaUrls?.[0] || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=300&q=80'}
                          alt={item.title}
                          className="w-10 h-10 object-cover rounded-lg shrink-0 group-hover:scale-105 transition-transform"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-stone-800 truncate group-hover:text-indigo-600 transition-colors">
                            {item.title}
                          </p>
                          <p className="text-[10px] font-mono font-extrabold text-stone-500">
                            ₹{item.price.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Search Results list */
              <div className="p-2 max-h-[380px] overflow-y-auto divide-y divide-stone-100/70">
                {(() => {
                  const query = searchQuery.toLowerCase().trim();
                  const matches = products.filter(p => 
                    p.title.toLowerCase().includes(query) ||
                    p.category.toLowerCase().includes(query) ||
                    p.description.toLowerCase().includes(query)
                  );

                  if (isLoadingProducts) {
                    return (
                      <div className="p-4 space-y-3">
                        <div className="h-10 bg-stone-100 rounded-xl animate-pulse"></div>
                        <div className="h-10 bg-stone-100 rounded-xl animate-pulse"></div>
                        <div className="h-10 bg-stone-100 rounded-xl animate-pulse"></div>
                      </div>
                    );
                  }

                  if (matches.length === 0) {
                    return (
                      <div className="py-8 text-center space-y-2">
                        <Search className="w-8 h-8 text-stone-300 mx-auto" />
                        <p className="text-xs font-bold text-stone-700">No matching boutique products</p>
                        <p className="text-[10px] text-stone-400 max-w-xs mx-auto">
                          Try searching for "sweater", "roses", "coffee", "journal" or change your keywords.
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-1">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-stone-400 px-2 py-1 flex items-center justify-between">
                        <span>Matching Catalog ({matches.length})</span>
                        <span className="text-indigo-600 font-mono">Live Search</span>
                      </div>
                      {matches.slice(0, 5).map((item) => (
                        <div
                          key={item.id}
                          onClick={() => {
                            setSelectedProductForModal(item);
                            setIsSearchFocused(false);
                          }}
                          className="p-2 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer flex items-center gap-3 group"
                        >
                          <img
                            src={item.mediaUrls?.[0]}
                            alt={item.title}
                            className="w-10 h-10 object-cover rounded-lg shrink-0 group-hover:scale-105 transition-transform"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-stone-800 truncate group-hover:text-indigo-600 transition-colors">
                              {item.title}
                            </p>
                            <p className="text-[10px] text-stone-400 truncate">
                              {item.category} • {item.stock > 0 ? 'In Stock' : 'Out of Stock'}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs font-mono font-bold text-stone-900">
                              ₹{item.price.toLocaleString('en-IN')}
                            </p>
                            <p className="text-[9px] text-indigo-600 font-bold flex items-center justify-end gap-0.5">
                              <span>View</span>
                              <ChevronRight className="w-3 h-3" />
                            </p>
                          </div>
                        </div>
                      ))}

                      {matches.length > 5 && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsSearchFocused(false);
                            if (!['home', 'categories', 'deals'].includes(activeTab)) {
                              setActiveTab('categories');
                            }
                          }}
                          className="w-full py-2 mt-2 bg-stone-100 hover:bg-indigo-50 hover:text-indigo-600 text-stone-700 text-xs font-extrabold rounded-xl transition-all text-center flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>See all {matches.length} results</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <div 
      ref={scrollContainerRef}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      className={`flex-1 flex flex-col min-h-0 max-w-full overflow-x-hidden bg-stone-50/50 overflow-y-auto pb-12 transition-colors duration-150 ${isDarkMode ? 'bg-stone-900 text-white' : ''}`}
    >
      {/* Pull-To-Refresh Visual Indicator Banner */}
      <div 
        style={{ height: `${pullDistance}px`, opacity: pullDistance > 0 ? 1 : 0 }}
        className={`relative overflow-hidden w-full ${
          isDarkMode 
            ? 'bg-stone-850 border-stone-800 text-stone-200' 
            : 'bg-stone-50 border-stone-100 text-stone-500'
        } border-b flex items-center justify-center transition-all duration-150 pointer-events-none z-30 select-none shrink-0`}
      >
        <div className="flex items-center gap-2.5 px-4 py-2">
          <div className="relative flex items-center justify-center">
            {isRefreshing ? (
              <RefreshCw className="w-4 h-4 text-indigo-500 animate-spin" />
            ) : refreshCompleted ? (
              <span className="text-emerald-500 font-extrabold text-sm">✓</span>
            ) : (
              <RefreshCw 
                className={`w-4 h-4 ${isDarkMode ? 'text-stone-400' : 'text-stone-400'} transition-transform duration-75`}
                style={{ transform: `rotate(${pullDistance * 3}deg)` }}
              />
            )}
          </div>
          <span className={`text-[11px] font-bold ${isDarkMode ? 'text-stone-300' : 'text-stone-500'} font-sans tracking-tight`}>
            {isRefreshing 
              ? "Refreshing boutique inventory from Firestore..." 
              : refreshCompleted 
                ? "Boutique catalog successfully synchronized!" 
                : pullDistance >= 65 
                  ? "Release to trigger refresh" 
                  : "Pull down to refresh catalog..."}
          </span>
        </div>
      </div>
      
      
      {/* Top Header Row matching Alina Putri UI */}
      <header className="p-4 sm:p-6 pb-4 flex flex-col gap-3 border-b border-stone-100/10 shrink-0 bg-white">
        <div className="flex items-center justify-between w-full gap-3 md:gap-6">
          <div className="flex items-center gap-3 shrink-0">
            {/* Menu Icon Toggle */}
            <button
              onClick={onToggleSidebar}
              className="p-2.5 bg-white hover:bg-stone-50 rounded-xl border border-stone-150 text-stone-600 transition-all flex items-center justify-center shrink-0"
              title="Open Menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Title / Brand Name on Mobile, or page title if not search page */}
            {(!isSearchPage) ? (
              <div className="text-left animate-in fade-in duration-200">
                <h1 className="font-sans font-extrabold text-stone-950 tracking-tight text-sm sm:text-md">
                  {getPageTitle()}
                </h1>
                {getPageSubtitle() && (
                  <p className="text-[9px] sm:text-[10px] font-mono text-stone-400 font-bold uppercase tracking-wider mt-0.5">
                    {getPageSubtitle()}
                  </p>
                )}
              </div>
            ) : (
              /* Personal Greeting Label on search page */
              <div className="text-left animate-in fade-in duration-200 shrink-0 pt-1.5 sm:pt-2">
                <span className="font-sans font-bold text-stone-400 text-[10px] sm:text-xs uppercase tracking-wider block leading-none mb-0.5">
                  Hello,
                </span>
                <h1 className="font-['Playfair_Display',Georgia,serif] font-black italic text-indigo-600 text-xl sm:text-2xl leading-tight tracking-tight block">
                  {(user?.displayName || customerProfile.name || '').trim().split(' ')[0] || 'Friend'}
                </h1>
              </div>
            )}
          </div>

          {/* TABLET / DESKTOP SEARCH BAR (Row 1, hidden on mobile) */}
          {isSearchPage && renderRichSearchBar('hidden md:flex flex-1 max-w-md lg:max-w-xl mx-2 mt-1.5')}

          {/* Top-Right Profile / Actions */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              onClick={() => setActiveTab('wishlist')}
              className={`relative p-2 bg-white hover:bg-stone-50 rounded-full border border-stone-100 shadow-xs text-stone-600 transition-all ${
                activeTab === 'wishlist' ? 'text-rose-500 border-rose-100 bg-rose-50/20' : ''
              }`}
              title="Open Wishlist"
            >
              <Heart className={`w-4 h-4 ${wishlist.length > 0 ? 'text-rose-500 fill-rose-500' : ''}`} />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 text-[8px] font-bold text-white rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>
            
            <button
              onClick={() => setActiveTab('cart-checkout')}
              className="relative p-2 bg-white hover:bg-stone-50 rounded-full border border-stone-100 shadow-xs text-stone-600 transition-all"
              title="Open Cart"
            >
              <ShoppingBag className="w-4 h-4" />
              {cart.reduce((sum, item) => sum + item.quantity, 0) > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-indigo-600 text-[8px] font-bold text-white rounded-full flex items-center justify-center">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>

            <button
              onClick={handleOpenProfileDrawer}
              className="flex items-center gap-2 pl-2 border-l border-stone-100 cursor-pointer hover:opacity-90 group transition-all"
              title="View Profile Details"
            >
              <img
                src={customerProfile.avatar}
                alt={customerProfile.name}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-indigo-100 ring-2 ring-transparent group-hover:ring-indigo-100 group-hover:border-indigo-300 transition-all animate-in fade-in zoom-in-75 duration-300"
              />
              <div className="hidden md:block text-left">
                <p className="text-xs font-bold text-stone-800 leading-none group-hover:text-indigo-600 transition-colors">{customerProfile.name}</p>
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar - Row 2 (Visible only on mobile search page) */}
        {isSearchPage && renderRichSearchBar('flex md:hidden w-full animate-in slide-in-from-top-3 duration-200 mt-1.5')}
      </header>

      {/* Main Container */}
      <main className="p-3.5 sm:p-6 space-y-5 sm:space-y-7 flex-1 overflow-x-hidden">
        {(() => {
          switch (activeTab) {
            case 'wishlist':
              return (
                <div className="space-y-6">
                  {products.filter(p => wishlist.includes(p.id)).length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-center py-20 px-6 space-y-4 bg-white border border-stone-100 rounded-3xl shadow-2xs">
                      <div className="p-4 bg-rose-50 text-rose-500 rounded-full">
                        <Heart className="w-8 h-8 fill-rose-100" />
                      </div>
                      <div className="max-w-sm space-y-2">
                        <h3 className="font-sans font-bold text-stone-800 text-sm">Your Wishlist is Empty</h3>
                        <p className="text-xs text-stone-400 leading-relaxed">
                          Tap the heart icon on any aesthetic model or fresh bouquet in our discovery grid to save them here.
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab('home')}
                        className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer"
                      >
                        Discover Products
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 md:gap-5">
                      {products.filter(p => wishlist.includes(p.id)).map((prod) => {
                        const isWishlisted = wishlist.includes(prod.id);
                        return (
                          <div
                            key={prod.id}
                            onClick={() => openDetailModal(prod)}
                            className="bg-white border border-stone-100 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md cursor-pointer transition-all flex flex-col group text-left"
                          >
                            <div className="relative h-28 sm:h-52 bg-stone-100 overflow-hidden shrink-0">
                              <img
                                src={prod.mediaUrls[0]}
                                alt={prod.title}
                                className="w-full h-full object-cover object-center group-hover:scale-105 transition-all duration-300"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute right-1.5 top-1.5 sm:right-3 sm:top-3 flex items-center gap-1 sm:gap-1.5">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleShareProduct(prod);
                                  }}
                                  className="p-1 sm:p-1.5 bg-white/80 hover:bg-white backdrop-blur-xs rounded-full shadow-xs text-stone-400 hover:text-indigo-600 transition-all cursor-pointer"
                                  title="Share product"
                                >
                                  <Share2 className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleWishlist(prod.id);
                                  }}
                                  className="p-1 sm:p-1.5 bg-white/80 hover:bg-white backdrop-blur-xs rounded-full shadow-xs text-rose-500 hover:text-stone-400 transition-all cursor-pointer"
                                >
                                  <Heart className={`w-3 sm:w-3.5 h-3 sm:h-3.5 transition-colors ${isWishlisted ? 'text-rose-500 fill-rose-500' : 'text-stone-400'}`} />
                                </button>
                              </div>
                            </div>
                            <div className="p-2 sm:p-3.5 flex-1 flex flex-col justify-between">
                              <div>
                                <h4 className="text-[10px] sm:text-xs font-bold text-stone-800 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                                  {prod.title}
                                </h4>
                              </div>
                              <div className="flex items-center justify-between mt-2 sm:mt-3">
                                <span className="text-[10px] sm:text-sm font-black text-stone-900 font-mono">
                                  ₹{prod.price.toFixed(2)}
                                </span>
                                <div className="p-1 sm:p-1.5 bg-indigo-50 group-hover:bg-indigo-600 text-indigo-600 group-hover:text-white rounded-full transition-all shrink-0">
                                  <Plus className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );

            case 'orders':
              return (
                <div className="space-y-6 text-left">
                  {orders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-center py-20 px-6 space-y-4 bg-white border border-stone-100 rounded-3xl shadow-2xs">
                      <div className="p-4 bg-stone-50 text-stone-400 rounded-full">
                        <ShoppingBag className="w-8 h-8" />
                      </div>
                      <div>
                        <h3 className="font-sans font-bold text-stone-800 text-sm">No Orders Placed Yet</h3>
                        <p className="text-xs text-stone-400 mt-1 max-w-sm leading-relaxed">
                          Complete a mock checkout from your shopping cart drawer to list secure order transactions.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((ord) => (
                        <div key={ord.id} className="bg-white border border-stone-150 rounded-2xl p-5 shadow-2xs space-y-4">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-stone-50">
                            <div>
                              <span className="text-[10px] font-mono font-bold text-stone-400">ORDER ID: {ord.id}</span>
                              <p className="text-[11px] text-stone-500 font-semibold mt-0.5">
                                {new Date(ord.timestamp).toLocaleDateString()} at {new Date(ord.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`text-[10px] font-bold font-mono px-2.5 py-1 rounded-md border ${
                                ord.paymentStatus === 'Paid' || ord.paymentStatus === 'COD (Paid)'
                                  ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                                  : ord.paymentStatus === 'COD (Pending)' || (ord.paymentMethod?.toLowerCase().includes('cod'))
                                  ? 'text-amber-800 bg-amber-50 border-amber-300'
                                  : 'text-stone-700 bg-stone-100 border-stone-200'
                              }`}>
                                {ord.paymentStatus || (ord.paymentMethod?.toLowerCase().includes('cod') ? 'COD (Pending)' : 'Paid')}
                              </span>
                              <span className={`text-[10px] font-bold font-mono px-2.5 py-1 rounded-md ${
                                ord.orderStatus === 'Processing' ? 'text-amber-600 bg-amber-50 animate-pulse' :
                                ord.orderStatus === 'Accepted' ? 'text-blue-600 bg-blue-50 animate-pulse' :
                                ord.orderStatus === 'Packed' ? 'text-purple-600 bg-purple-50' :
                                ord.orderStatus === 'Shipped' ? 'text-amber-600 bg-amber-50' :
                                ord.orderStatus === 'Delivered' ? 'text-emerald-600 bg-emerald-50' :
                                'text-rose-600 bg-rose-50'
                              }`}>
                                {ord.orderStatus}
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenOrderInvoice(ord);
                                }}
                                className="text-[10px] font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-2.5 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer"
                                title="View detailed tax invoice"
                              >
                                <FileText className="w-3 h-3" /> View Invoice
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCustomerConfirmModal({
                                    title: "Clear Order History?",
                                    message: "Are you sure you want to clear this order from your order history? This will permanently hide it from your view, but the seller will still have it on record.",
                                    onConfirm: () => {
                                      setOrders?.(prev => prev.map(o => o.id === ord.id ? { ...o, customerCleared: true } : o));
                                    }
                                  });
                                }}
                                className="text-[9px] font-bold text-stone-400 hover:text-rose-600 bg-stone-50 hover:bg-rose-50 border border-stone-200 hover:border-rose-200 px-2 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer"
                                title="Clear from History"
                              >
                                <X className="w-2.5 h-2.5" /> Clear History
                              </button>
                            </div>
                          </div>
                          
                          <div className="space-y-4 pt-1">
                            {ord.productList.map((item, idx) => {
                              const existingReview = reviews.find(r => r.orderId === ord.id && r.productId === item.productId);
                              const isFormOpen = activeReviewForm?.orderId === ord.id && activeReviewForm?.productId === item.productId;

                              return (
                                <div key={idx} className="border-b border-stone-100/60 last:border-0 pb-4 last:pb-0 pt-4 first:pt-0">
                                  <div className="flex gap-4 items-center">
                                    <img src={item.mediaUrl} alt={item.title} className="w-14 h-14 rounded-xl object-cover border border-stone-150 shadow-3xs shrink-0" />
                                    <div className="flex-1 min-w-0">
                                      <h4 className="text-xs font-extrabold text-stone-800 truncate">{item.title}</h4>
                                      <p className="text-[10px] text-stone-400 font-semibold mt-0.5">Qty: {item.quantity} | Size: {item.selectedSize || 'Standard'} | Color: {item.selectedColor || 'N/A'}</p>
                                      {item.giftNote && <p className="text-[10px] text-indigo-600 font-medium italic mt-0.5">Gift Note: "{item.giftNote}"</p>}
                                    </div>
                                    <div className="text-right shrink-0 flex flex-col items-end">
                                      <span className="text-xs font-black text-stone-800 font-mono">₹{(item.price * item.quantity).toFixed(2)}</span>
                                      
                                      {/* Rate & Review Button or Status */}
                                      {!existingReview && !isFormOpen && (
                                        <div className="mt-1.5">
                                          <button
                                            onClick={() => {
                                              handleOpenReviewForm(ord.id, item.productId, ord.customerName);
                                            }}
                                            className="inline-flex items-center gap-1 text-[9px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-600 hover:text-white px-2 py-1 rounded-md transition-all duration-200 cursor-pointer"
                                          >
                                            <Star className="w-2.5 h-2.5 fill-current" />
                                            Rate & Review
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  {/* Reviewed badge & View detailed feedback toggle */}
                                  {existingReview && (
                                    <div className="mt-2.5 bg-stone-50 rounded-xl p-3 border border-stone-100">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <div className="flex text-amber-500">
                                            {Array.from({ length: 5 }).map((_, i) => (
                                              <Star
                                                key={i}
                                                className={`w-3 h-3 ${i < existingReview.rating ? 'fill-amber-500 stroke-none' : 'text-stone-200'}`}
                                              />
                                            ))}
                                          </div>
                                          <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-sm flex items-center gap-1">
                                            <CheckCircle className="w-2.5 h-2.5" />
                                            Reviewed
                                          </span>
                                        </div>
                                        <button
                                          onClick={() => setExpandedReviewId(expandedReviewId === existingReview.id ? null : existingReview.id)}
                                          className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold transition-colors cursor-pointer"
                                        >
                                          {expandedReviewId === existingReview.id ? 'Hide Feedback ↑' : 'View Feedback ↓'}
                                        </button>
                                      </div>

                                      {/* View detailed feedback body */}
                                      {expandedReviewId === existingReview.id && (
                                        <div className="mt-2.5 pt-2.5 border-t border-stone-100 space-y-2 text-xs text-stone-600">
                                          <p className="font-semibold text-stone-800 leading-relaxed italic">
                                            "{existingReview.text}"
                                          </p>
                                          <div className="flex flex-wrap gap-1.5 mt-2">
                                            <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                              existingReview.recommended ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
                                            }`}>
                                              {existingReview.recommended ? <ThumbsUp className="w-2.5 h-2.5" /> : <ThumbsDown className="w-2.5 h-2.5" />}
                                              {existingReview.recommended ? 'Recommends item' : 'Does not recommend'}
                                            </span>
                                            {existingReview.tags?.map(tag => (
                                              <span key={tag} className="text-[9px] font-bold text-stone-500 bg-stone-100 px-1.5 py-0.5 rounded">
                                                {tag}
                                              </span>
                                            ))}
                                          </div>
                                          <p className="text-[10px] text-stone-400 font-medium">
                                            By {existingReview.author} on {new Date(existingReview.date).toLocaleDateString()}
                                          </p>
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {/* Interactive Feedback Form */}
                                  {isFormOpen && (
                                    <div className="mt-3 bg-stone-50 border border-indigo-100 rounded-xl p-4 space-y-4">
                                      <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                                        <h5 className="text-[11px] font-black text-stone-800 flex items-center gap-1.5 uppercase tracking-wider">
                                          <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
                                          Rate Your Experience
                                        </h5>
                                        <button
                                          onClick={handleCloseReviewForm}
                                          className="p-1 text-stone-400 hover:text-stone-700 rounded-full transition-colors cursor-pointer"
                                        >
                                          <X className="w-3.5 h-3.5" />
                                        </button>
                                      </div>

                                      {reviewSuccessMessage ? (
                                        <div className="flex flex-col items-center justify-center py-4 text-center space-y-2">
                                          <div className="p-2 bg-emerald-50 text-emerald-500 rounded-full">
                                            <CheckCircle className="w-8 h-8" />
                                          </div>
                                          <p className="text-xs font-bold text-stone-800">{reviewSuccessMessage}</p>
                                          <button
                                            onClick={handleCloseReviewForm}
                                            className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg mt-1 hover:bg-indigo-100 transition-colors cursor-pointer"
                                          >
                                            Done
                                          </button>
                                        </div>
                                      ) : (
                                        <div className="space-y-4">
                                          {/* Star Rating Selector */}
                                          <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                                              Overall Rating
                                            </label>
                                            <div className="flex items-center gap-1.5">
                                              <div className="flex text-stone-300">
                                                {Array.from({ length: 5 }).map((_, i) => {
                                                  const starVal = i + 1;
                                                  const isHighlighted = (feedbackHoverRating !== null ? feedbackHoverRating : feedbackRating) >= starVal;
                                                  return (
                                                    <button
                                                      key={i}
                                                      type="button"
                                                      onClick={() => setFeedbackRating(starVal)}
                                                      onMouseEnter={() => setFeedbackHoverRating(starVal)}
                                                      onMouseLeave={() => setFeedbackHoverRating(null)}
                                                      className="p-0.5 hover:scale-110 transition-transform duration-100 focus:outline-none cursor-pointer"
                                                    >
                                                      <Star
                                                        className={`w-6 h-6 transition-colors duration-100 ${
                                                          isHighlighted ? 'fill-amber-400 text-amber-400' : 'text-stone-300'
                                                        }`}
                                                      />
                                                    </button>
                                                  );
                                                })}
                                              </div>
                                              <span className="text-[10px] font-bold text-stone-600 pl-1">
                                                {feedbackRating === 1 && "Disappointing 😟"}
                                                {feedbackRating === 2 && "Fair 😐"}
                                                {feedbackRating === 3 && "Good 🙂"}
                                                {feedbackRating === 4 && "Excellent! 😄"}
                                                {feedbackRating === 5 && "Perfect Masterpiece! 🤩"}
                                              </span>
                                            </div>
                                          </div>

                                          {/* Written Review Text Area */}
                                          <div className="space-y-1.5">
                                            <div className="flex justify-between items-center">
                                              <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                                                Written Feedback
                                              </label>
                                              <span className="text-[9px] text-stone-400 font-medium">
                                                {feedbackText.length}/1000 characters
                                              </span>
                                            </div>
                                            <textarea
                                              value={feedbackText}
                                              onChange={(e) => setFeedbackText(e.target.value.slice(0, 1000))}
                                              placeholder="Share details about style, material, sizing, or delivery experience..."
                                              rows={3}
                                              className="w-full bg-white border border-stone-200 text-xs p-2.5 rounded-xl focus:outline-none focus:border-indigo-400 font-medium shadow-3xs"
                                            />
                                          </div>

                                          {/* Recommendation Toggle */}
                                          <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                                              Would you recommend this item?
                                            </label>
                                            <div className="flex gap-2">
                                              <button
                                                type="button"
                                                onClick={() => setFeedbackRecommended(true)}
                                                className={`flex-1 py-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                                  feedbackRecommended
                                                    ? 'border-emerald-600 bg-emerald-50/50 text-emerald-700 shadow-3xs'
                                                    : 'border-stone-200 bg-white hover:bg-stone-50 text-stone-600'
                                                }`}
                                              >
                                                <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" />
                                                <span>Yes, Absolutely</span>
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => setFeedbackRecommended(false)}
                                                className={`flex-1 py-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                                  !feedbackRecommended
                                                    ? 'border-rose-600 bg-rose-50/50 text-rose-700 shadow-3xs'
                                                    : 'border-stone-200 bg-white hover:bg-stone-50 text-stone-600'
                                                }`}
                                              >
                                                <ThumbsDown className="w-3.5 h-3.5 text-rose-600" />
                                                <span>No, needs improvement</span>
                                              </button>
                                            </div>
                                          </div>

                                          {/* Quick tags selection */}
                                          <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                                              Select Matching Tags (Optional)
                                            </label>
                                            <div className="flex flex-wrap gap-1.5">
                                              {['Superb Quality', 'Perfect Sizing', 'Beautiful Wrap', 'Fast Shipping', 'Sleek Aesthetics', 'Good Value', 'Highly Recommend'].map(tag => {
                                                const isSelected = feedbackTags.includes(tag);
                                                return (
                                                  <button
                                                    key={tag}
                                                    type="button"
                                                    onClick={() => {
                                                      if (isSelected) {
                                                        setFeedbackTags(prev => prev.filter(t => t !== tag));
                                                      } else {
                                                        setFeedbackTags(prev => [...prev, tag]);
                                                      }
                                                    }}
                                                    className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                                                      isSelected
                                                        ? 'bg-indigo-600 text-white shadow-3xs border border-indigo-600'
                                                        : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
                                                    }`}
                                                  >
                                                    {tag}
                                                  </button>
                                                );
                                              })}
                                            </div>
                                          </div>

                                          {/* Author Name & Anonymous toggle */}
                                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                            <div className="space-y-1">
                                              <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                                                Reviewer Name
                                              </label>
                                              <input
                                                type="text"
                                                disabled={feedbackIsAnonymous}
                                                value={reviewAuthorName}
                                                onChange={(e) => setReviewAuthorName(e.target.value)}
                                                className={`w-full bg-white border border-stone-200 text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-indigo-400 font-semibold shadow-3xs ${
                                                  feedbackIsAnonymous ? 'opacity-50 bg-stone-100 cursor-not-allowed' : ''
                                                }`}
                                              />
                                            </div>
                                            <div className="flex items-center gap-2 pt-5 sm:pl-2">
                                              <input
                                                type="checkbox"
                                                id="anonymous-check"
                                                checked={feedbackIsAnonymous}
                                                onChange={(e) => setFeedbackIsAnonymous(e.target.checked)}
                                                className="w-4 h-4 text-indigo-600 border-stone-300 rounded focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
                                              />
                                              <label htmlFor="anonymous-check" className="text-xs text-stone-600 font-semibold cursor-pointer select-none">
                                                Post review anonymously
                                              </label>
                                            </div>
                                          </div>

                                          {/* Submit and Cancel Buttons */}
                                          <div className="flex justify-end gap-2.5 pt-2 border-t border-stone-150">
                                            <button
                                              type="button"
                                              onClick={handleCloseReviewForm}
                                              className="px-3.5 py-2 text-xs font-bold text-stone-500 hover:bg-stone-150 rounded-xl transition-all cursor-pointer"
                                            >
                                              Cancel
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                onAddReview({
                                                  productId: item.productId,
                                                  orderId: ord.id,
                                                  rating: feedbackRating,
                                                  text: feedbackText.trim() || "Verified customer feedback.",
                                                  author: feedbackIsAnonymous ? "Anonymous Customer" : (reviewAuthorName.trim() || "Verified Buyer"),
                                                  recommended: feedbackRecommended,
                                                  tags: feedbackTags
                                                });
                                                setReviewSuccessMessage("Thank you! Your feedback has been saved and shared with the boutique.");
                                              }}
                                              className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md transition-all flex items-center gap-1 cursor-pointer"
                                            >
                                              Submit Review
                                            </button>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex flex-col sm:flex-row justify-between sm:items-center pt-3 border-t border-stone-100 text-[10px] gap-2">
                            <span className="text-stone-400 font-semibold">Shipping to: {ord.shippingDetails.name}, {ord.shippingDetails.address}, {ord.shippingDetails.city}</span>
                            <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                              <button
                                onClick={() => handleOpenOrderInvoice(ord)}
                                className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-[10px] font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                                title="View detailed order invoice"
                              >
                                <FileText className="w-3.5 h-3.5" /> View Invoice
                              </button>
                              <span className="font-bold text-stone-800 text-xs text-right">Total Amount: <span className="font-mono text-indigo-600 font-black">₹{ord.totalAmount.toFixed(2)}</span></span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );

            case 'collections':
              return (
                <div className="space-y-6 text-left">
                  {[
                    { title: 'Spring Pastel Dream 🌸', desc: 'Light clothing, floral prints, and custom lilac and rose bouquet accessories.', img: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&auto=format&fit=crop' },
                    { title: 'Tokyo Minimalist Living 🌿', desc: 'Neutral linen garments, premium sleek shades, and green leaf design accents.', img: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&auto=format&fit=crop' },
                    { title: 'Chic Parisian Evening 🍷', desc: 'Delicate white musk scents, leather handbags, and gold retro statements.', img: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800&auto=format&fit=crop' }
                  ].map((col, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        if (idx === 0) setCategoryFilter('Clothing');
                        else if (idx === 1) setCategoryFilter('Aesthetic');
                        else setCategoryFilter('Gifts');
                        setActiveTab('home');
                      }}
                      className="group cursor-pointer rounded-3xl overflow-hidden border border-stone-100 shadow-2xs hover:shadow-md transition-all relative h-64 flex items-end p-8 bg-stone-900 text-white"
                    >
                      <img src={col.img} alt={col.title} className="absolute inset-0 w-full h-full object-cover object-center opacity-60 group-hover:scale-102 transition-all duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/20 to-transparent" />
                      <div className="relative space-y-2 max-w-md">
                        <h3 className="text-lg font-extrabold tracking-tight">{col.title}</h3>
                        <p className="text-xs text-stone-200 font-medium leading-relaxed">{col.desc}</p>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-300 mt-2 hover:text-white transition-colors">
                          Explore Collection →
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              );

            case 'coupons':
              const displayCoupons = [
                ...coupons.filter(c => c.isActive).map(c => ({
                  code: c.code,
                  discount: c.fixedUnitPrice !== undefined
                    ? `ONLY ₹${c.fixedUnitPrice} / PRODUCT`
                    : c.discount > 0
                      ? `${(c.discount * 100).toFixed(0)}% OFF`
                      : 'FREE SHIPPING',
                  desc: c.description,
                  expiry: 'Active Now',
                  highlight: c.fixedUnitPrice !== undefined
                })),
                ...(!coupons.some(c => c.code.toUpperCase() === 'FREESHIP')
                  ? [{ code: 'FREESHIP', discount: 'FREE SHIPPING', desc: 'Get free delivery on any purchase.', expiry: 'Expires 30 Nov 2026', highlight: false }]
                  : [])
              ];
              return (
                <div className="max-w-2xl space-y-4 text-left">
                  {displayCoupons.map((c) => (
                    <div key={c.code} className={`bg-white border rounded-2xl p-5 shadow-2xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden ${c.highlight ? 'border-amber-200' : 'border-stone-150'}`}>
                      <div className={`absolute top-0 right-0 w-24 h-24 rounded-full -mr-12 -mt-12 opacity-50 pointer-events-none ${c.highlight ? 'bg-amber-100' : 'bg-indigo-50'}`} />
                      <div>
                        <span className={`text-[9px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider ${c.highlight ? 'text-amber-700 bg-amber-50' : 'text-indigo-600 bg-indigo-50'}`}>{c.discount}</span>
                        <h3 className="font-sans font-extrabold text-stone-850 text-xs mt-2.5">{c.code}</h3>
                        <p className="text-[11px] text-stone-500 font-semibold mt-1 leading-relaxed">{c.desc}</p>
                        <p className="text-[9px] text-stone-400 font-bold mt-2 tracking-wide uppercase">{c.expiry}</p>
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(c.code);
                          setShareToastMessage(`Copied "${c.code}"! Paste it at checkout.`);
                          setTimeout(() => setShareToastMessage(null), 3000);
                        }}
                        className="px-4 py-2 border border-stone-200 hover:bg-stone-50 text-stone-600 text-xs font-bold rounded-xl bg-white transition-all whitespace-nowrap cursor-pointer"
                      >
                        Copy Code
                      </button>
                    </div>
                  ))}
                </div>
              );

            case 'addresses':
              const addressList = user?.savedAddresses || [];
              return (
                <div className="max-w-3xl text-left space-y-6">
                  {/* Header card with Add Address button */}
                  <div className="bg-white border border-stone-150 rounded-2xl p-5 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-indigo-600 shrink-0" />
                        <h3 className="font-sans font-extrabold text-stone-900 text-base">Saved Shipping Addresses</h3>
                      </div>
                      <p className="text-xs font-medium text-stone-400 mt-0.5">
                        Manage your delivery locations. Added addresses automatically sync with your checkout delivery profile.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleOpenAddAddress}
                      className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-sans font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-all shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                      Add New Address
                    </button>
                  </div>

                  {addressSuccess && (
                    <div className="p-3.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-100 flex items-center gap-2 animate-in fade-in duration-200">
                      <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>{addressSuccess}</span>
                    </div>
                  )}

                  {addressList.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {addressList.map((profile, index) => {
                        const isDefault = index === 0;
                        const isConfirmingDelete = deletingAddressId === profile.id;
                        return (
                          <div key={profile.id} className={`bg-white border rounded-2xl p-5 shadow-2xs space-y-3 relative flex flex-col justify-between transition-all ${isDefault ? 'border-indigo-200 ring-2 ring-indigo-50/50' : 'border-stone-150 hover:border-stone-250'}`}>
                            <div>
                              <div className="flex justify-between items-center pb-2.5 mb-3 border-b border-stone-100">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md uppercase tracking-wider">
                                    {profile.label}
                                  </span>
                                  {isDefault && (
                                    <span className="inline-flex items-center gap-1 text-[9px] bg-amber-50 border border-amber-200 text-amber-700 px-2 py-0.5 rounded-full font-extrabold">
                                      <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-500 stroke-[2]" /> Default Address
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditAddress(profile)}
                                    className="p-1.5 text-stone-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                                    title="Edit Address"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>

                                  {isConfirmingDelete ? (
                                    <div className="flex items-center gap-1 animate-in fade-in duration-150">
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteAddress(profile.id)}
                                        className="text-white bg-rose-600 hover:bg-rose-700 px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer"
                                      >
                                        Delete
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setDeletingAddressId(null)}
                                        className="text-stone-500 bg-stone-100 hover:bg-stone-200 px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setDeletingAddressId(profile.id)}
                                      className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                      title="Delete Address"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div className="space-y-1 text-xs font-medium text-stone-600">
                                <p className="font-extrabold text-stone-900 text-sm">{profile.firstName} {profile.lastName}</p>
                                <p className="text-stone-700">{profile.address}</p>
                                {profile.apartment && <p className="text-stone-500">{profile.apartment}</p>}
                                <p className="text-stone-600">{profile.city}, {profile.state} {profile.zipCode}</p>
                                <p className="text-stone-500 text-[11px] font-bold uppercase">{profile.country}</p>
                                <div className="pt-2 flex flex-col gap-0.5 text-[11px] text-stone-400 font-mono">
                                  <span>Phone: {profile.phone}</span>
                                  <span>Email: {profile.email}</span>
                                </div>
                              </div>
                            </div>

                            {!isDefault && (
                              <div className="pt-3 border-t border-stone-100 mt-3">
                                <button
                                  type="button"
                                  onClick={() => handleSetDefaultAddress(profile.id)}
                                  className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer inline-flex items-center gap-1"
                                >
                                  <Star className="w-3 h-3" /> Set as Default Address
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="bg-white border border-stone-150 rounded-2xl p-10 text-center space-y-4">
                      <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto">
                        <MapPin className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-base font-extrabold text-stone-800">No saved addresses yet</p>
                        <p className="text-xs text-stone-400 max-w-sm mx-auto">
                          Add a delivery address now so you can enjoy fast 1-click checkout whenever you place an order.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleOpenAddAddress}
                        className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-sans font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                        Add Your First Address
                      </button>
                    </div>
                  )}
                </div>
              );

            case 'settings':
              return (
                <div className="max-w-2xl space-y-6 text-left">
                  <div className="bg-white border border-stone-150 rounded-2xl p-6 shadow-xs space-y-6">
                    <div>
                      <h3 className="font-sans font-bold text-stone-900 text-base">Edit User Profile</h3>
                      <p className="text-stone-400 text-xs mt-1 font-medium">Update your display information and avatar image stored securely on Cloud Firestore.</p>
                    </div>

                    {profileUpdateSuccess && (
                      <div className="p-3.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-100 flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
                        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{profileUpdateSuccess}</span>
                      </div>
                    )}

                    {profileUpdateError && (
                      <div className="p-3.5 bg-rose-50 text-rose-700 text-xs font-bold rounded-xl border border-rose-100 flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
                        <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                        <span>{profileUpdateError}</span>
                      </div>
                    )}

                    {user ? (
                      <form onSubmit={handleUpdateProfileSubmit} className="space-y-6">
                        {/* Avatar Image Preview Section */}
                        <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-stone-50/50 rounded-2xl border border-stone-100">
                          <div className="relative group">
                            <img
                              src={editPhotoUrl || 'https://api.dicebear.com/7.x/bottts/svg?seed=Felix&backgroundColor=f5f5f4'}
                              alt="Profile Preview"
                              onError={(e) => {
                                // Fallback if url is broken
                                (e.currentTarget as HTMLImageElement).src = 'https://api.dicebear.com/7.x/bottts/svg?seed=Felix&backgroundColor=f5f5f4';
                              }}
                              className="w-20 h-20 rounded-full object-cover border-2 border-indigo-100 shadow-sm transition-all"
                            />
                            <div className="absolute inset-0 bg-black/25 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                              <User className="w-5 h-5 text-white" />
                            </div>
                          </div>
                          <div className="space-y-1 text-center sm:text-left">
                            <h4 className="font-sans font-bold text-stone-800 text-sm">
                              {`${editFirstName} ${editLastName}`.trim() || 'Aesthetic Explorer'}
                            </h4>
                            <p className="text-[10px] text-stone-400 font-extrabold uppercase tracking-wider">
                              Logged in via {user.email ? 'Email Account' : 'Mobile Phone'}
                            </p>
                            <p className="text-[10px] font-mono text-stone-500">
                              UID: {user.uid}
                            </p>
                          </div>
                        </div>

                        {/* Fields */}
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block mb-1.5 text-[10px] text-stone-500 font-bold uppercase tracking-wider px-1">
                                First Name *
                              </label>
                              <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400 pointer-events-none">
                                  <User className="w-4 h-4 text-stone-400" />
                                </span>
                                <input
                                  type="text"
                                  required
                                  value={editFirstName}
                                  onChange={(e) => setEditFirstName(e.target.value)}
                                  placeholder="First Name"
                                  className="w-full bg-white border border-stone-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold text-stone-800 outline-hidden"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block mb-1.5 text-[10px] text-stone-500 font-bold uppercase tracking-wider px-1">
                                Last Name *
                              </label>
                              <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400 pointer-events-none">
                                  <User className="w-4 h-4 text-stone-400" />
                                </span>
                                <input
                                  type="text"
                                  required
                                  value={editLastName}
                                  onChange={(e) => setEditLastName(e.target.value)}
                                  placeholder="Last Name"
                                  className="w-full bg-white border border-stone-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold text-stone-800 outline-hidden"
                                />
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className="block mb-1.5 text-[10px] text-stone-500 font-bold uppercase tracking-wider px-1">
                              Upload Profile Photo
                            </label>
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                              <label className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl cursor-pointer transition-all shadow-xs flex items-center justify-center gap-2 select-none active:scale-[0.98]">
                                <Upload className="w-4 h-4" />
                                <span>Select Photo from Device</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      if (file.size > 10000000) {
                                        setProfileUpdateError('Please select an image smaller than 10MB.');
                                        return;
                                      }
                                      setProfileUpdateError(null);
                                      const reader = new FileReader();
                                      reader.onloadend = async () => {
                                        if (typeof reader.result === 'string') {
                                          const compressed = await compressAvatarImage(reader.result, 300, 0.8);
                                          setEditPhotoUrl(compressed);
                                        }
                                      };
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                />
                              </label>
                              {editPhotoUrl && editPhotoUrl.startsWith('data:image/') ? (
                                <div className="text-[10px] text-emerald-600 font-bold bg-emerald-50 border border-emerald-100 px-3 py-2 rounded-xl flex items-center gap-1.5">
                                  <CheckCircle className="w-3.5 h-3.5" />
                                  <span>Custom local photo selected</span>
                                </div>
                              ) : (
                                <div className="text-[10px] text-stone-400 font-semibold px-3 py-2">
                                  JPG, PNG, WebP supported
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Secured Read Only Fields */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                            {user.email && (
                              <div>
                                <label className="block mb-1.5 text-[10px] text-stone-400 font-bold uppercase tracking-wider px-1 flex items-center gap-1">
                                  <span>Secure Email</span>
                                </label>
                                <div className="relative">
                                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400 pointer-events-none">
                                    <Mail className="w-4 h-4 text-stone-400" />
                                  </span>
                                  <input
                                    type="email"
                                    readOnly
                                    value={user.email}
                                    className="w-full bg-stone-50 border border-stone-150 rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold text-stone-500 cursor-not-allowed outline-hidden"
                                  />
                                </div>
                              </div>
                            )}

                            <div>
                              <label className="block mb-1.5 text-[10px] text-stone-400 font-bold uppercase tracking-wider px-1">
                                Linked Phone Number
                              </label>
                              <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400 pointer-events-none">
                                  <Phone className="w-4 h-4 text-stone-400" />
                                </span>
                                <input
                                  type="text"
                                  readOnly
                                  value={
                                    (user.savedAddresses && user.savedAddresses.length > 0)
                                      ? user.savedAddresses[0].phone
                                      : (user.shippingAddress?.phone || '')
                                  }
                                  placeholder="No phone number linked (save checkout profile first)"
                                  className="w-full bg-stone-50 border border-stone-150 rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold text-stone-500 cursor-not-allowed outline-hidden"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-2 border-t border-stone-100 flex justify-end">
                          <button
                            type="submit"
                            disabled={isUpdatingProfile || !editFirstName.trim() || !editLastName.trim()}
                            className={`px-6 py-2.5 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer ${
                              isUpdatingProfile || !editFirstName.trim() || !editLastName.trim()
                                ? 'bg-indigo-400 cursor-not-allowed'
                                : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98]'
                            }`}
                          >
                            {isUpdatingProfile ? (
                              <>
                                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Saving to Firestore...</span>
                              </>
                            ) : (
                              <span>Save Profile Changes</span>
                            )}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="text-center py-6">
                        <AlertCircle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                        <p className="text-xs font-bold text-stone-600">Please log in to edit your profile settings.</p>
                      </div>
                    )}
                  </div>
                </div>
              );

            case 'chat-seller':
              return (
                <div className="space-y-6">
                  <SellerChatView products={products} onOpenProductDetail={onOpenProductDetail} />
                </div>
              );

            case 'cart-checkout':
              return (
                <div className="space-y-6">
                  <CartCheckoutView
                    cart={cart}
                    setCart={setCart}
                    products={products}
                    onOpenProductDetail={onOpenProductDetail}
                    onCheckoutSuccess={onCheckoutSuccess}
                    setActiveTab={setActiveTab}
                    coupons={coupons}
                    user={user}
                    onUpdateProfile={onUpdateProfile}
                  />
                </div>
              );

            case 'all-products':
              return (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="bg-gradient-to-r from-stone-50 via-indigo-50/20 to-stone-50 p-6 rounded-3xl border border-stone-150">
                    <div className="flex items-center gap-2">
                      <Grid className="w-5 h-5 text-indigo-600" />
                      <h3 className="font-sans font-extrabold text-stone-900 text-base">
                        All Products
                      </h3>
                    </div>
                    <p className="text-xs text-stone-500 font-medium leading-relaxed mt-1.5">
                      Explore our complete collection of curated aesthetic items.
                    </p>
                  </div>

                  {isLoadingProducts ? (
                    <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 md:gap-5">
                      {renderSkeletonGrid(8)}
                    </div>
                  ) : allProductsList.length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-center py-20 px-6 space-y-4 bg-white border border-stone-100 rounded-3xl shadow-2xs">
                      <p className="text-xs font-medium text-stone-400">No products available.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 md:gap-5">
                      {allProductsList.map((prod) => {
                        const isWishlisted = wishlist.includes(prod.id);
                        return (
                          <div
                            key={prod.id}
                            onClick={() => openDetailModal(prod)}
                            className="bg-white border border-stone-100 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md cursor-pointer transition-all flex flex-col group text-left animate-in fade-in zoom-in-95 duration-200"
                          >
                            <div className="relative h-28 sm:h-52 bg-stone-100 overflow-hidden shrink-0">
                              <img
                                src={prod.mediaUrls[0]}
                                alt={prod.title}
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&auto=format&fit=crop&q=80';
                                }}
                                className="w-full h-full object-cover object-center group-hover:scale-105 transition-all duration-300"
                                referrerPolicy="no-referrer"
                              />
                              {prod.originalPrice && (
                                <span className="absolute left-1.5 top-1.5 sm:left-3 sm:top-3 bg-rose-500 text-white font-extrabold text-[8px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full shadow-xs">
                                  -{Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100)}%
                                </span>
                              )}
                              <div className="absolute right-1.5 top-1.5 sm:right-3 sm:top-3 flex items-center gap-1 sm:gap-1.5">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleShareProduct(prod);
                                  }}
                                  className="p-1 sm:p-1.5 bg-white/80 hover:bg-white backdrop-blur-xs rounded-full shadow-xs text-stone-400 hover:text-indigo-600 transition-all cursor-pointer"
                                  title="Share product"
                                >
                                  <Share2 className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleWishlist(prod.id);
                                  }}
                                  className="p-1 sm:p-1.5 bg-white/80 hover:bg-white backdrop-blur-xs rounded-full shadow-xs text-stone-400 hover:text-rose-500 transition-all cursor-pointer"
                                >
                                  <Heart className={`w-3 sm:w-3.5 h-3 sm:h-3.5 transition-colors ${isWishlisted ? 'text-rose-500 fill-rose-500' : 'text-stone-400 hover:text-rose-500'}`} />
                                </button>
                              </div>
                            </div>
                            <div className="p-2 sm:p-3.5 flex-1 flex flex-col justify-between">
                              <div>
                                <h4 className="text-[10px] sm:text-xs font-bold text-stone-800 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                                  {prod.title}
                                </h4>
                              </div>
                              <div className="flex items-center justify-between mt-2 sm:mt-3">
                                <div className="flex items-baseline gap-1 sm:gap-1.5 flex-wrap">
                                  <span className="text-[10px] sm:text-sm font-black text-stone-900 font-mono">
                                    ₹{prod.price.toFixed(2)}
                                  </span>
                                  {prod.originalPrice && (
                                    <span className="text-[8px] sm:text-[10px] text-stone-400 line-through font-medium font-mono">
                                      ₹{prod.originalPrice.toFixed(2)}
                                    </span>
                                  )}
                                </div>
                                <div className="p-1 sm:p-1.5 bg-indigo-50 group-hover:bg-indigo-600 text-indigo-600 group-hover:text-white rounded-full transition-all shrink-0">
                                  <Plus className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );

            default:
              return searchQuery.trim() !== '' ? (
                <div className="space-y-6 text-left animate-in fade-in duration-300">
                  {/* Aesthetic Search Results Banner */}
                  <div className="bg-gradient-to-r from-stone-50 via-indigo-50/20 to-stone-50 p-6 rounded-3xl border border-stone-150">
                    <div className="flex items-center gap-2">
                      <Search className="w-5 h-5 text-indigo-600" />
                      <h3 className="font-sans font-extrabold text-stone-900 text-base">
                        Search Results for "{searchQuery}"
                      </h3>
                    </div>
                    <p className="text-xs text-stone-500 font-medium leading-relaxed mt-1.5">
                      We found {sortedProducts.length} matching {sortedProducts.length === 1 ? 'product' : 'products'} based on title or category.
                    </p>
                  </div>

                  {/* Search Results Grid */}
                  {isLoadingProducts ? (
                    <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 md:gap-5">
                      {renderSkeletonGrid(8)}
                    </div>
                  ) : sortedProducts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-center py-20 px-6 space-y-4 bg-white border border-stone-100 rounded-3xl shadow-2xs">
                      <div className="p-4 bg-stone-50 text-stone-400 rounded-full">
                        <Search className="w-8 h-8" />
                      </div>
                      <div className="max-w-sm space-y-2">
                        <h3 className="font-sans font-bold text-stone-800 text-sm">No Match Found</h3>
                        <p className="text-xs text-stone-400 leading-relaxed">
                          We couldn't find any items matching your search query. Try checking for typos or searching a different term.
                        </p>
                      </div>
                      <button
                        onClick={() => setSearchQuery('')}
                        className="px-6 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                      >
                        Clear Search
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 md:gap-5">
                      {sortedProducts.map((prod) => {
                        const isWishlisted = wishlist.includes(prod.id);
                        return (
                          <div
                            key={prod.id}
                            onClick={() => openDetailModal(prod)}
                            className="bg-white border border-stone-100 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md cursor-pointer transition-all flex flex-col group text-left animate-in fade-in zoom-in-95 duration-200"
                          >
                            <div className="relative h-28 sm:h-52 bg-stone-100 overflow-hidden shrink-0">
                              <img
                                src={prod.mediaUrls[0]}
                                alt={prod.title}
                                className="w-full h-full object-cover object-center group-hover:scale-105 transition-all duration-300"
                                referrerPolicy="no-referrer"
                              />
                              {prod.originalPrice && (
                                <span className="absolute left-1.5 top-1.5 sm:left-3 sm:top-3 bg-rose-500 text-white font-extrabold text-[8px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full shadow-xs">
                                  -{Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100)}%
                                </span>
                              )}
                              <div className="absolute right-1.5 top-1.5 sm:right-3 sm:top-3 flex items-center gap-1 sm:gap-1.5">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleShareProduct(prod);
                                  }}
                                  className="p-1 sm:p-1.5 bg-white/80 hover:bg-white backdrop-blur-xs rounded-full shadow-xs text-stone-400 hover:text-indigo-600 transition-all cursor-pointer"
                                  title="Share product"
                                >
                                  <Share2 className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleWishlist(prod.id);
                                  }}
                                  className="p-1 sm:p-1.5 bg-white/80 hover:bg-white backdrop-blur-xs rounded-full shadow-xs text-stone-400 hover:text-rose-500 transition-all cursor-pointer"
                                >
                                  <Heart className={`w-3 sm:w-3.5 h-3 sm:h-3.5 transition-colors ${isWishlisted ? 'text-rose-500 fill-rose-500' : 'text-stone-400 hover:text-rose-500'}`} />
                                </button>
                              </div>
                            </div>
                            <div className="p-2 sm:p-3.5 flex-1 flex flex-col justify-between">
                              <div>
                                <h4 className="text-[10px] sm:text-xs font-bold text-stone-800 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                                  {prod.title}
                                </h4>
                              </div>
                              <div className="flex items-center justify-between mt-2 sm:mt-3">
                                <div className="flex items-baseline gap-1 sm:gap-1.5 flex-wrap">
                                  <span className="text-[10px] sm:text-sm font-black text-stone-900 font-mono">
                                    ₹{prod.price.toFixed(2)}
                                  </span>
                                  {prod.originalPrice && (
                                    <span className="text-[8px] sm:text-[10px] text-stone-400 line-through font-medium font-mono">
                                      ₹{prod.originalPrice.toFixed(2)}
                                    </span>
                                  )}
                                </div>
                                <div className="p-1 sm:p-1.5 bg-indigo-50 group-hover:bg-indigo-600 text-indigo-600 group-hover:text-white rounded-full transition-all shrink-0">
                                  <Plus className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* Majestic Premium Unified Interactive Promo Carousel/Slider (Full Width) */}
                  <section id="hero-carousel-section" className="relative w-full h-48 sm:h-64 md:h-80 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs border border-stone-100 flex items-center p-4 sm:p-6 md:p-12 transition-all duration-500">
                    {/* Active slide background gradient */}
                    <div className={`absolute inset-0 bg-gradient-to-r ${currentSlide.gradient} transition-all duration-700 z-0`} />
                    
                    {/* Decorative Background Image for New Collection */}
                    {currentSlide.image && (
                      <div className="absolute right-0 bottom-0 top-0 w-1/2 hidden md:block z-0">
                        <img
                          src={currentSlide.image}
                          alt="Boutique Collection"
                          className="w-full h-full object-cover object-center rounded-l-[40px] opacity-85"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}

                    {/* Decorative Background Icon */}
                    {!currentSlide.image && (
                      <div className="absolute right-12 bottom-12 opacity-15 rotate-12 z-0 scale-150">
                        {renderSlideIcon(currentSlide.iconName, currentSlide.isDark)}
                      </div>
                    )}

                    {/* Content Layer (Always relative z-10 for high contrast and accessibility) */}
                    <div className="relative z-10 max-w-xs sm:max-w-md md:max-w-xl space-y-1.5 sm:space-y-3 md:space-y-4 text-left">
                      <span className={`inline-block px-2.5 py-0.5 text-[9px] sm:text-[10px] font-extrabold rounded-full tracking-wider uppercase ${
                        currentSlide.isDark 
                          ? 'bg-white/20 text-white' 
                          : 'bg-white/80 text-indigo-600'
                      }`}>
                        {currentSlide.tag}
                      </span>
                      
                      <h2 className={`font-sans font-extrabold text-lg sm:text-2xl md:text-4xl tracking-tight leading-tight whitespace-pre-line ${
                        currentSlide.isDark ? 'text-white' : 'text-stone-900'
                      }`}>
                        {currentSlide.title}
                      </h2>
                      
                      <p className={`text-[10px] sm:text-xs md:text-sm font-semibold max-w-xs md:max-w-md leading-relaxed line-clamp-2 sm:line-clamp-none ${
                        currentSlide.isDark ? 'text-white/85' : 'text-stone-500'
                      }`}>
                        {currentSlide.desc}
                      </p>
                      
                      <div className="flex items-center gap-3 pt-0.5 sm:pt-1">
                        <button
                          onClick={() => handleSlideAction(currentSlide)}
                          className={`px-3.5 py-1.5 sm:px-5 sm:py-2.5 font-bold text-[11px] sm:text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                            currentSlide.isDark
                              ? 'bg-white hover:bg-stone-50 text-stone-900'
                              : 'bg-stone-900 hover:bg-stone-800 text-white'
                          }`}
                        >
                          {currentSlide.buttonText}
                          <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Controls & Indicators Layer */}
                    <div className="absolute bottom-3 right-3 sm:bottom-6 sm:right-6 md:right-12 flex items-center gap-1.5 sm:gap-3 z-20">
                      {/* Left/Right Arrow Buttons */}
                      <button
                        onClick={() => setActiveSlide(prev => (prev - 1 + activeSlides.length) % activeSlides.length)}
                        className={`p-1 sm:p-2 rounded-lg sm:rounded-xl backdrop-blur-xs transition-all border cursor-pointer ${
                          currentSlide.isDark
                            ? 'bg-white/10 hover:bg-white/20 border-white/10 text-white'
                            : 'bg-stone-900/5 hover:bg-stone-900/10 border-stone-200/40 text-stone-700'
                        }`}
                        title="Previous slide"
                      >
                        <ChevronLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>

                      <div className="flex gap-1 sm:gap-1.5 items-center">
                        {activeSlides.map((slide, index) => (
                          <button
                            key={slide.id}
                            onClick={() => setActiveSlide(index)}
                            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                              activeSlide === index 
                                ? `w-4 sm:w-5 ${currentSlide.isDark ? 'bg-white' : 'bg-stone-900'}` 
                                : `w-1.5 ${currentSlide.isDark ? 'bg-white/30 hover:bg-white/50' : 'bg-stone-900/20 hover:bg-stone-900/40'}`
                            }`}
                            title={`Go to slide ${index + 1}`}
                          />
                        ))}
                      </div>

                      <button
                        onClick={() => setActiveSlide(prev => (prev + 1) % activeSlides.length)}
                        className={`p-1 sm:p-2 rounded-lg sm:rounded-xl backdrop-blur-xs transition-all border cursor-pointer ${
                          currentSlide.isDark
                            ? 'bg-white/10 hover:bg-white/20 border-white/10 text-white'
                            : 'bg-stone-900/5 hover:bg-stone-900/10 border-stone-200/40 text-stone-700'
                        }`}
                        title="Next slide"
                      >
                        <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                    </div>
                  </section>

                  {/* Category Circle Selectors */}
                  <section id="categories-selector-container">
                    <div className="flex overflow-x-auto pb-2 gap-2.5 sm:gap-3 md:grid md:grid-cols-6 md:gap-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {[
                        { id: 'All', label: 'All Items', emoji: '✨' },
                        { id: 'Clothing', label: 'Clothing', emoji: '👗' },
                        { id: 'Gifts', label: 'Luxury Gifts', emoji: '🎁' },
                        { id: 'Bouquets', label: 'Bouquets', emoji: '💐' },
                        { id: 'Aesthetic', label: 'Aesthetic', emoji: '🌿' },
                        { id: 'deals', label: 'More', emoji: '🛍️', triggerTab: 'deals' }
                      ].map((cat) => {
                        const isSelected = categoryFilter === cat.id;
                        return (
                          <button
                            key={cat.id}
                            onClick={() => {
                              if (cat.triggerTab) {
                                setActiveTab(cat.triggerTab);
                              } else {
                                setCategoryFilter(cat.id as any);
                              }
                            }}
                            className={`flex flex-col items-center py-2 px-2.5 sm:py-3.5 sm:px-4 bg-white hover:bg-stone-50 border rounded-xl sm:rounded-2xl shadow-xs hover:shadow-sm transition-all group cursor-pointer flex-1 min-w-[76px] sm:min-w-[100px] md:min-w-0 shrink-0 ${
                              isSelected ? 'border-indigo-600 ring-1 ring-indigo-50 bg-indigo-50/20' : 'border-stone-100'
                            }`}
                          >
                            <span className="text-lg sm:text-2xl mb-0.5 sm:mb-1.5 transform group-hover:scale-110 transition-transform">{cat.emoji}</span>
                            <span className={`text-[10px] sm:text-xs font-bold leading-tight text-center ${isSelected ? 'text-indigo-600' : 'text-stone-600'}`}>
                              {cat.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>



                  {/* Best Deals For You Column Grid */}
                  <section id="best-deals-grid-section" className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="font-sans font-bold text-stone-900 text-lg tracking-tight">Best Deals for You</h3>
                      <button onClick={() => { setActiveTab('deals'); setCategoryFilter('All'); }} className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:text-indigo-800 transition-colors">
                        View All <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 md:gap-5">
                      {isLoadingProducts ? (
                        renderSkeletonGrid(4)
                      ) : bestDeals.length === 0 ? (
                        <p className="text-xs font-medium text-stone-400 py-6 col-span-full text-center">No deals matching the filter.</p>
                      ) : (
                        bestDeals.map((prod) => {
                          const isWishlisted = wishlist.includes(prod.id);
                          return (
                            <div
                              key={prod.id}
                              onClick={() => openDetailModal(prod)}
                              className="bg-white border border-stone-100 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md cursor-pointer transition-all flex flex-col group text-left"
                            >
                              {/* Photo with original price tag indicator */}
                              <div className="relative h-28 sm:h-52 bg-stone-100 overflow-hidden shrink-0">
                                <img
                                  src={prod.mediaUrls[0]}
                                  alt={prod.title}
                                  onError={(e) => {
                                    (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&auto=format&fit=crop&q=80';
                                  }}
                                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-all duration-300"
                                  referrerPolicy="no-referrer"
                                />
                                {prod.originalPrice && (
                                  <span className="absolute left-1.5 top-1.5 sm:left-3 sm:top-3 bg-rose-500 text-white font-extrabold text-[8px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full shadow-xs">
                                    -{Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100)}%
                                  </span>
                                )}
                                <div className="absolute right-1.5 top-1.5 sm:right-3 sm:top-3 flex items-center gap-1 sm:gap-1.5">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleShareProduct(prod);
                                    }}
                                    className="p-1 sm:p-1.5 bg-white/80 hover:bg-white backdrop-blur-xs rounded-full shadow-xs text-stone-400 hover:text-indigo-600 transition-all cursor-pointer"
                                    title="Share product"
                                  >
                                    <Share2 className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleWishlist(prod.id);
                                    }}
                                    className="p-1 sm:p-1.5 bg-white/80 hover:bg-white backdrop-blur-xs rounded-full shadow-xs text-stone-400 hover:text-rose-500 transition-all cursor-pointer"
                                  >
                                    <Heart className={`w-3 sm:w-3.5 h-3 sm:h-3.5 transition-colors ${isWishlisted ? 'text-rose-500 fill-rose-500' : 'text-stone-400 hover:text-rose-500'}`} />
                                  </button>
                                </div>
                                {prod.videoUrl && (
                                  <span className="absolute bottom-1.5 left-1.5 sm:bottom-3 sm:left-3 bg-black/65 backdrop-blur-xs text-[8px] sm:text-[9px] font-bold text-white px-1.5 sm:px-2 py-0.5 rounded-md flex items-center gap-1">
                                    <Play className="w-2 sm:w-2.5 h-2 sm:h-2.5 fill-white stroke-none" /> Video
                                  </span>
                                )}
                              </div>

                              <div className="p-2 sm:p-3.5 flex-1 flex flex-col justify-between">
                                <div>
                                  <h4 className="text-[10px] sm:text-xs font-bold text-stone-800 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                                    {prod.title}
                                  </h4>
                                </div>

                                <div className="flex items-center justify-between mt-2 sm:mt-3">
                                  <div className="flex items-baseline gap-1 sm:gap-1.5 flex-wrap">
                                    <span className="text-[10px] sm:text-sm font-black text-stone-900 font-mono">
                                      ₹{prod.price.toFixed(2)}
                                    </span>
                                    {prod.originalPrice && (
                                      <span className="text-[8px] sm:text-[10px] text-stone-400 line-through font-medium font-mono">
                                        ₹{prod.originalPrice.toFixed(2)}
                                      </span>
                                    )}
                                  </div>
                                  <div className="p-1 sm:p-1.5 bg-indigo-50 group-hover:bg-indigo-600 text-indigo-600 group-hover:text-white rounded-full transition-all shrink-0">
                                    <Plus className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </section>

                  {/* All Products Grid */}
                  <section id="all-products-grid-section" className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="font-sans font-bold text-stone-900 text-lg tracking-tight">All products</h3>
                      <button onClick={() => setActiveTab('all-products')} className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:text-indigo-800 transition-colors">
                        View All <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 md:gap-5">
                      {isLoadingProducts ? (
                        renderSkeletonGrid(8)
                      ) : allProductsList.length === 0 ? (
                        <p className="text-xs font-medium text-stone-400 py-6 col-span-full text-center">No products matching the filter.</p>
                      ) : (
                        allProductsList.slice(0, 8).map((prod) => {
                          const isWishlisted = wishlist.includes(prod.id);
                          return (
                            <div
                              key={prod.id}
                              onClick={() => openDetailModal(prod)}
                              className="bg-white border border-stone-100 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md cursor-pointer transition-all flex flex-col group text-left"
                            >
                              {/* Photo */}
                              <div className="relative h-28 sm:h-52 bg-stone-100 overflow-hidden shrink-0">
                                <img
                                  src={prod.mediaUrls[0]}
                                  alt={prod.title}
                                  onError={(e) => {
                                    (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&auto=format&fit=crop&q=80';
                                  }}
                                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-all duration-300"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute right-1.5 top-1.5 sm:right-3 sm:top-3 flex items-center gap-1 sm:gap-1.5">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleShareProduct(prod);
                                    }}
                                    className="p-1 sm:p-1.5 bg-white/80 hover:bg-white backdrop-blur-xs rounded-full shadow-xs text-stone-400 hover:text-indigo-600 transition-all cursor-pointer"
                                    title="Share product"
                                  >
                                    <Share2 className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleWishlist(prod.id);
                                    }}
                                    className="p-1 sm:p-1.5 bg-white/80 hover:bg-white backdrop-blur-xs rounded-full shadow-xs text-stone-400 hover:text-rose-500 transition-all cursor-pointer"
                                  >
                                    <Heart className={`w-3 sm:w-3.5 h-3 sm:h-3.5 transition-colors ${isWishlisted ? 'text-rose-500 fill-rose-500' : 'text-stone-400 hover:text-rose-500'}`} />
                                  </button>
                                </div>
                              </div>

                              <div className="p-2 sm:p-3.5 flex-1 flex flex-col justify-between">
                                <div>
                                  <h4 className="text-[10px] sm:text-xs font-bold text-stone-800 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                                    {prod.title}
                                  </h4>
                                </div>

                                <div className="flex items-center justify-between mt-2 sm:mt-3">
                                  <span className="text-[10px] sm:text-sm font-black text-stone-900 font-mono">
                                    ₹{prod.price.toFixed(2)}
                                  </span>
                                  <div className="p-1 sm:p-1.5 bg-indigo-50 group-hover:bg-indigo-600 text-indigo-600 group-hover:text-white rounded-full transition-all shrink-0">
                                    <Plus className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </section>
                </>
              );
          }
        })()}
      </main>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProductForModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              setSelectedProductForModal(null);
              setDetailQty(1);
              setGiftNote('');
              setSelectedSize('');
              setSelectedColor('');
            }}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col md:flex-row border border-stone-100"
            >
            {/* Left side: Photo/Video Carousel */}
            <div className="w-full md:w-1/2 bg-stone-100 relative h-64 md:h-[600px] shrink-0">
              {isVideoMode && selectedProductForModal.videoUrl ? (
                /* Video Player Mode */
                <div className="w-full h-full relative bg-black flex items-center justify-center">
                  <video
                    ref={videoRef}
                    src={selectedProductForModal.videoUrl}
                    autoPlay={isVideoPlaying}
                    loop
                    muted={isVideoMuted}
                    className="w-full h-full object-contain"
                  />
                  {/* Video Controls overlay */}
                  <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center">
                    <div className="flex gap-2">
                      <button
                        onClick={toggleVideoPlay}
                        className="p-2 bg-black/50 hover:bg-black/80 rounded-full text-white transition-all shadow-sm"
                      >
                        {isVideoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                      </button>
                      <button
                        onClick={() => setIsVideoMuted(!isVideoMuted)}
                        className="p-2 bg-black/50 hover:bg-black/80 rounded-full text-white transition-all shadow-sm"
                      >
                        {isVideoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                    </div>
                    <button
                      onClick={() => setIsVideoMode(false)}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] rounded-lg tracking-wider shadow-sm transition-all uppercase"
                    >
                      View Photos
                    </button>
                  </div>
                </div>
              ) : (
                /* Photo Showcase Mode */
                <div 
                  className="w-full h-full relative group"
                  onTouchStart={handleTouchStart}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                >
                  <img
                    src={selectedProductForModal.mediaUrls[activeMediaIndex]}
                    alt={selectedProductForModal.title}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&auto=format&fit=crop&q=80';
                    }}
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                  
                  {selectedProductForModal.mediaUrls.length > 1 && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMediaIndex((prev) => (prev > 0 ? prev - 1 : selectedProductForModal.mediaUrls.length - 1));
                        }}
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-white/70 hover:bg-white rounded-full text-stone-800 shadow-sm opacity-0 group-hover:opacity-100 transition-all z-10 cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMediaIndex((prev) => (prev < selectedProductForModal.mediaUrls.length - 1 ? prev + 1 : 0));
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-white/70 hover:bg-white rounded-full text-stone-800 shadow-sm opacity-0 group-hover:opacity-100 transition-all z-10 cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}

                  {/* Photo Indicator Dots */}
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-1.5 bg-black/30 px-3 py-1.5 rounded-full backdrop-blur-xs">
                    {selectedProductForModal.mediaUrls.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveMediaIndex(idx)}
                        className={`w-2 h-2 rounded-full transition-all ${
                          activeMediaIndex === idx ? 'bg-white w-4' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Video Switch Overlay Button */}
                  {selectedProductForModal.videoUrl && (
                    <button
                      onClick={() => {
                        setIsVideoMode(true);
                        setIsVideoPlaying(true);
                        setIsVideoMuted(true);
                      }}
                      className="absolute bottom-4 right-4 px-3 py-1.5 bg-black/60 hover:bg-black/80 backdrop-blur-xs text-white text-[10px] font-bold rounded-lg flex items-center gap-1 shadow-sm transition-all"
                    >
                      <Play className="w-3 h-3 fill-white stroke-none" /> Play Video
                    </button>
                  )}
                </div>
              )}

              {/* Back close button */}
              <button
                onClick={() => setSelectedProductForModal(null)}
                className="absolute left-4 top-4 p-2 bg-white/80 hover:bg-white rounded-full shadow-md text-stone-600 hover:text-stone-950 transition-all md:hidden"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Right side: Specifications Form */}
            <div className="flex-1 p-6 md:p-8 flex flex-col justify-between overflow-y-auto max-h-[50vh] md:max-h-full">
              {/* Top part info */}
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2.5 py-1 rounded-md">
                      {selectedProductForModal.category}
                    </span>
                    <h2 className="font-sans font-extrabold text-xl md:text-2xl text-stone-900 tracking-tight mt-2.5">
                      {selectedProductForModal.title}
                    </h2>
                  </div>
                  <button
                    onClick={() => setSelectedProductForModal(null)}
                    className="p-1.5 bg-stone-100 hover:bg-stone-200 rounded-full text-stone-500 hover:text-stone-800 transition-all hidden md:block"
                  >
                    <X className="w-4.5 h-4.5" />
                  </button>
                </div>

                {/* Pricing & Rating */}
                <div className="flex items-center gap-4 border-b border-stone-50 pb-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-black text-indigo-600 font-mono">
                      ₹{selectedProductForModal.price.toFixed(2)}
                    </span>
                    {selectedProductForModal.originalPrice && (
                      <span className="text-xs text-stone-400 line-through font-mono">
                        ₹{selectedProductForModal.originalPrice.toFixed(2)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center text-amber-500 gap-0.5 pl-4 border-l border-stone-100">
                    <Star className="w-4 h-4 fill-amber-500 stroke-none" />
                    <span className="text-xs font-bold text-stone-700 mt-0.5">
                      {selectedProductForModal.rating || '4.8'}
                    </span>
                    <span className="text-[10px] text-stone-400 font-semibold mt-0.5">
                      ({selectedProductForModal.reviewsCount || '120'} reviews)
                    </span>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">About this item</p>
                  <p className="text-xs text-stone-500 leading-relaxed font-medium">
                    {selectedProductForModal.description}
                  </p>
                </div>

                {/* Variant Specs: Sizes (if any) */}
                {selectedProductForModal.variants.sizes && selectedProductForModal.variants.sizes.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                      Select Size/Capacity
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedProductForModal.variants.sizes.map((sz) => (
                        <button
                          key={sz}
                          onClick={() => setSelectedSize(sz)}
                          className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all ${
                            selectedSize === sz
                              ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700'
                              : 'border-stone-200 hover:bg-stone-50 text-stone-600'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Variant Specs: Colors (if any) */}
                {selectedProductForModal.variants.colors && selectedProductForModal.variants.colors.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                      Select Color Theme
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedProductForModal.variants.colors.map((col) => (
                        <button
                          key={col}
                          onClick={() => setSelectedColor(col)}
                          className={`px-3.5 py-1.5 text-xs font-bold rounded-xl border transition-all ${
                            selectedColor === col
                              ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700'
                              : 'border-stone-200 hover:bg-stone-50 text-stone-600'
                          }`}
                        >
                          {col}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Personalized Gift Note (if any) */}
                {selectedProductForModal.variants.hasPersonalizedNote && (
                  <div className="space-y-2 p-3.5 bg-indigo-50/40 rounded-2xl border border-indigo-100/30">
                    <label className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-1">
                      <Gift className="w-3.5 h-3.5 shrink-0" />
                      Add Free Personalized Ribbon/Gift Note
                    </label>
                    <textarea
                      placeholder="Type your elegant note here (e.g. 'Happy Birthday Alina! Love, Mom')"
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      rows={2}
                      className="w-full bg-white border border-stone-200 text-xs p-2.5 rounded-xl focus:outline-none focus:border-indigo-400 font-semibold"
                    />
                  </div>
                )}

                {/* Customer Reviews Section */}
                <div className="pt-6 border-t border-stone-100 space-y-4 text-left">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-bold text-stone-900 uppercase tracking-widest">
                      Boutique Feedback & Reviews
                    </h3>
                    <span className="text-[10px] font-bold font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                      {reviews.filter(r => r.productId === selectedProductForModal.id).length} Written
                    </span>
                  </div>

                  {(() => {
                    const rawReviewsList = reviews.filter(r => r.productId === selectedProductForModal.id);
                    const recommendationsCount = rawReviewsList.filter(r => r.recommended).length;
                    const recommendationRate = rawReviewsList.length > 0 
                      ? Math.round((recommendationsCount / rawReviewsList.length) * 100) 
                      : 100;

                    if (rawReviewsList.length === 0) {
                      return (
                        <div className="text-center py-6 bg-stone-50 rounded-2xl border border-stone-100 p-4">
                          <p className="text-xs text-stone-500 font-semibold">No feedback reviews submitted yet.</p>
                          <p className="text-[10px] text-stone-400 mt-1">Be the first to rate this item in your Order History!</p>
                        </div>
                      );
                    }

                    // Apply filters & sorting
                    let productReviewsList = [...rawReviewsList];
                    if (reviewFilterRating !== 'All') {
                      productReviewsList = productReviewsList.filter(r => r.rating === reviewFilterRating);
                    }

                    if (reviewSortBy === 'newest') {
                      productReviewsList.sort((a, b) => b.id.localeCompare(a.id));
                    } else if (reviewSortBy === 'highest') {
                      productReviewsList.sort((a, b) => b.rating - a.rating);
                    } else if (reviewSortBy === 'lowest') {
                      productReviewsList.sort((a, b) => a.rating - b.rating);
                    }

                    return (
                      <div className="space-y-3">
                        {/* Rating summary widget */}
                        <div className="bg-stone-50 rounded-2xl p-4 border border-stone-100 flex justify-between items-center gap-4">
                          <div className="space-y-1">
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-2xl font-black text-stone-800 font-mono">
                                {selectedProductForModal.rating || '5.0'}
                              </span>
                              <span className="text-xs text-stone-400 font-bold">/ 5</span>
                            </div>
                            <div className="flex text-amber-500">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3.5 h-3.5 ${
                                    i < Math.round(selectedProductForModal.rating || 5) 
                                      ? 'fill-amber-400 text-amber-400' 
                                      : 'text-stone-200'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <div className="text-right space-y-1">
                            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg flex items-center gap-1 shrink-0 justify-end">
                              <ThumbsUp className="w-3 h-3 text-emerald-600" />
                              {recommendationRate}% Recommend
                            </span>
                            <p className="text-[9px] text-stone-400 font-medium">Based on {rawReviewsList.length} verified purchases</p>
                          </div>
                        </div>

                        {/* Filtering and Sorting Toolbar */}
                        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 pb-1 border-b border-stone-100/60 text-[11px] font-semibold text-stone-500">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-stone-400">Filter:</span>
                            {(['All', 5, 4, 3, 2, 1] as const).map(rate => {
                              const isSelected = reviewFilterRating === rate;
                              return (
                                <button
                                  key={rate}
                                  type="button"
                                  onClick={() => setReviewFilterRating(rate)}
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-all cursor-pointer ${
                                    isSelected 
                                      ? 'bg-indigo-600 text-white border-indigo-600'
                                      : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                                  }`}
                                >
                                  {rate === 'All' ? 'All' : `${rate}★`}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span className="text-stone-400">Sort:</span>
                            <select
                              value={reviewSortBy}
                              onChange={(e) => setReviewSortBy(e.target.value as any)}
                              className="bg-stone-50 border border-stone-200 text-stone-600 px-2 py-0.5 rounded-md text-[10px] focus:outline-none cursor-pointer font-bold"
                            >
                              <option value="newest">Newest First</option>
                              <option value="highest">Highest Rating</option>
                              <option value="lowest">Lowest Rating</option>
                            </select>
                          </div>
                        </div>

                        {/* Individual Review cards list */}
                        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                          {productReviewsList.length === 0 ? (
                            <p className="text-center py-4 text-[10px] text-stone-400 font-bold italic">No reviews match the selected rating filter.</p>
                          ) : (
                            productReviewsList.map((rev) => (
                              <div key={rev.id} className="bg-white border border-stone-100 rounded-2xl p-3.5 space-y-2">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <p className="text-xs font-extrabold text-stone-800">{rev.author}</p>
                                    <p className="text-[9px] text-stone-400 font-semibold mt-0.5">
                                      {new Date(rev.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                    </p>
                                  </div>
                                  <div className="flex text-amber-400">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`w-3 h-3 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-stone-150'}`}
                                      />
                                    ))}
                                  </div>
                                </div>

                                <p className="text-xs text-stone-600 leading-relaxed font-medium italic">
                                  "{rev.text}"
                                </p>

                                <div className="flex flex-wrap gap-1">
                                  <span className={`inline-flex items-center gap-0.5 text-[8px] font-bold px-1.5 py-0.5 rounded ${
                                    rev.recommended ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
                                  }`}>
                                    {rev.recommended ? <ThumbsUp className="w-2 h-2 text-emerald-600" /> : <ThumbsDown className="w-2 h-2 text-rose-500" />}
                                    {rev.recommended ? 'Recommends' : 'Does not recommend'}
                                  </span>
                                  {rev.tags?.map(tag => (
                                    <span key={tag} className="text-[8px] font-bold text-stone-500 bg-stone-50 border border-stone-100 px-1.5 py-0.5 rounded">
                                      {tag}
                                    </span>
                                  ))}
                                </div>

                                {/* Display Seller Reply Inline (if exists) */}
                                {rev.reply && (
                                  <div className="mt-2.5 bg-indigo-50/50 rounded-xl p-2.5 border border-indigo-100/40 text-[11px] space-y-1 ml-4 border-l-2 border-l-indigo-500">
                                    <div className="flex items-center gap-1 font-black text-indigo-700 uppercase tracking-wider text-[9px]">
                                      <CheckCircle className="w-3 h-3 text-indigo-600" />
                                      Boutique Response
                                    </div>
                                    <p className="text-stone-600 font-semibold italic">
                                      "{rev.reply}"
                                    </p>
                                    <p className="text-[9px] text-stone-400 font-bold">
                                      Responded on {new Date(rev.replyDate || '').toLocaleDateString()}
                                    </p>
                                  </div>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Bottom Quantity & Add to Cart Action */}
              <div className="border-t border-stone-100 pt-5 mt-6 flex items-center justify-between gap-4">
                {/* Quantity input */}
                <div className="flex items-center bg-stone-100 rounded-xl p-1 gap-2.5">
                  <button
                    onClick={() => setDetailQty(Math.max(1, detailQty - 1))}
                    className="p-1.5 bg-white hover:bg-stone-200 rounded-lg text-stone-600 transition-all"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-sm font-bold font-mono text-stone-800 min-w-[20px] text-center">
                    {detailQty}
                  </span>
                  <button
                    onClick={() => setDetailQty(detailQty + 1)}
                    className="p-1.5 bg-white hover:bg-stone-200 rounded-lg text-stone-600 transition-all"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <button
                  onClick={() => handleAddToCart(selectedProductForModal)}
                  className="flex-1 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Shopping Cart
                </button>

                <button
                  onClick={() => handleBuyNow(selectedProductForModal)}
                  className="px-6 py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                  title="Buy this item now"
                >
                  <Zap className="w-4 h-4 text-white fill-white" />
                  <span>Buy Now</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>

      {/* Profile Details Slide-in Drawer */}
      {isProfileOpen && (
        <>
          {/* Backdrop */}
          <div
            onClick={handleCloseProfileDrawer}
            className="fixed inset-0 bg-stone-950/40 backdrop-blur-xs z-40 transition-opacity duration-300 animate-fade-in"
          />

          {/* Drawer Body - slide-in from right */}
          <div className="fixed inset-y-0 right-0 w-full sm:max-w-md bg-white shadow-2xl z-50 flex flex-col h-full animate-slide-in text-left border-l border-stone-100">
            {/* Header */}
            <div className="p-5 border-b border-stone-100 flex items-center justify-between bg-stone-50">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-indigo-600" />
                <h3 className="font-sans font-extrabold text-stone-900 text-sm tracking-tight uppercase">
                  Profile
                </h3>
              </div>
              <button
                onClick={handleCloseProfileDrawer}
                className="p-1.5 hover:bg-stone-200 rounded-full text-stone-500 transition-colors cursor-pointer"
                title="Close Profile"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Profile card header */}
              <div className="flex flex-col items-center text-center space-y-3 pb-6 border-b border-stone-100">
                <div className="relative">
                  <img
                    src={customerProfile.avatar}
                    alt={customerProfile.name}
                    className="w-20 h-20 rounded-full object-cover ring-4 ring-indigo-50 border-2 border-indigo-200"
                  />
                  <span className="absolute bottom-0 right-0 bg-amber-500 text-white p-1 rounded-full shadow-md" title="Gold Premium Tier">
                    <Award className="w-4 h-4 text-white fill-amber-300 stroke-amber-700" />
                  </span>
                </div>
                <div>
                  <h4 className="font-sans font-extrabold text-stone-900 text-lg">
                    {customerProfile.name}
                  </h4>
                  <p className="text-xs text-stone-400 font-medium">
                    {customerProfile.email}
                  </p>
                </div>
              </div>

              {/* Progress to next tier */}
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-100 space-y-2.5">
                <div className="flex justify-between text-[11px] font-bold text-stone-600">
                  <span>Loyalty Point Progress</span>
                  <span className="text-indigo-600">{customerProfile.points} / 1000 pts</span>
                </div>
                <div className="w-full bg-stone-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${(customerProfile.points / 1000) * 100}%` }}
                  />
                </div>
                <p className="text-[10px] text-stone-400 font-semibold text-center italic">
                  Earn 250 more points to unlock free priority express shipping!
                </p>
              </div>

              {/* Editing Form vs Details List */}
              {isEditingProfile ? (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <h5 className="text-[11px] font-black uppercase tracking-wider text-indigo-600">
                    Edit Contact Details
                  </h5>
                  <div className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-stone-500 tracking-wider">Full Name</label>
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-200 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs font-semibold text-stone-800 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-stone-500 tracking-wider">Phone Number</label>
                      <input
                        type="text"
                        required
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-200 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs font-semibold text-stone-800 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-stone-500 tracking-wider">Shipping Address</label>
                      <textarea
                        required
                        rows={3}
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-200 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs font-semibold text-stone-800 outline-none resize-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="flex-1 py-2 border border-stone-200 hover:bg-stone-50 text-stone-600 text-xs font-bold rounded-xl transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h5 className="text-[11px] font-black uppercase tracking-wider text-indigo-600">
                      Account Details
                    </h5>
                    <button
                      type="button"
                      onClick={() => {
                        handleCloseProfileDrawer();
                        setActiveTab('settings');
                      }}
                      className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      <Settings className="w-3 h-3" />
                      <span>Profile settings</span>
                    </button>
                  </div>

                  <div className="divide-y divide-stone-50 space-y-3.5">
                    <div className="flex items-start gap-3 pt-3.5 first:pt-0">
                      <Mail className="w-4 h-4 text-stone-400 mt-0.5 shrink-0" />
                      <div className="space-y-0.5">
                        <span className="block text-[9px] font-black uppercase tracking-wider text-stone-400">Email Address</span>
                        <span className="text-xs font-semibold text-stone-700">{customerProfile.email}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 pt-3.5">
                      <Phone className="w-4 h-4 text-stone-400 mt-0.5 shrink-0" />
                      <div className="space-y-0.5">
                        <span className="block text-[9px] font-black uppercase tracking-wider text-stone-400">Phone Number</span>
                        <span className="text-xs font-semibold text-stone-700">{customerProfile.phone}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 pt-3.5">
                      <MapPin className="w-4 h-4 text-stone-400 mt-0.5 shrink-0" />
                      <div className="space-y-0.5">
                        <span className="block text-[9px] font-black uppercase tracking-wider text-stone-400">Default Shipping Destination</span>
                        <span className="text-xs font-semibold text-stone-700 leading-relaxed">{customerProfile.address}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-stone-50 border-t border-stone-100 flex flex-col gap-2.5 mt-auto">
              <div className="flex justify-between items-center text-[10px] text-stone-400 font-bold">
                <span>Account Status</span>
                <span className="flex items-center gap-1 text-emerald-600">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Verified Active
                </span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Detailed Invoice & Order Receipt Modal */}
      {selectedOrderForInvoice && (() => {
        const ord = selectedOrderForInvoice;
        const subtotal = ord.productList.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const discount = ord.discountAmount !== undefined ? ord.discountAmount : (subtotal > ord.totalAmount ? (subtotal - ord.totalAmount) : 0);
        const shipping = ord.shippingFee !== undefined ? ord.shippingFee : (ord.totalAmount > subtotal ? (ord.totalAmount - subtotal) : 0);
        const taxInclusive = 0;

        return (
          <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-2xl w-full border border-stone-100 shadow-2xl overflow-hidden flex flex-col my-8 animate-in fade-in zoom-in-95 duration-250 text-stone-800 text-left">
              {/* Header */}
              <div className="p-6 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl">
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-sans font-black text-stone-900 text-sm tracking-tight">
                      Boutique Order Invoice
                    </h3>
                    <p className="text-[10px] font-mono text-stone-400 font-bold mt-0.5 uppercase tracking-wide">
                      Invoice ID: SKYLARK-ORD-{ord.id.slice(0, 8)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCloseOrderInvoice}
                  className="p-1.5 hover:bg-stone-100 text-stone-400 hover:text-stone-700 rounded-xl transition-all cursor-pointer"
                  title="Close Invoice"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh] scrollbar-thin">
                {/* Visual Status Header */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-stone-50 rounded-2xl border border-stone-100 text-xs">
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-wider text-stone-400">Order Date</span>
                    <span className="font-bold text-stone-700">
                      {new Date(ord.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-wider text-stone-400">Payment Method</span>
                    <span className="font-bold text-stone-800 font-mono text-[11px] block truncate">
                      {ord.paymentMethod || (ord.paymentStatus?.toLowerCase().includes('cod') ? 'Cash on Delivery (COD)' : 'UPI / Online')}
                    </span>
                    {ord.razorpayPaymentId && (
                      <span className="block text-[9px] text-indigo-600 font-mono truncate" title={ord.razorpayPaymentId}>
                        ID: {ord.razorpayPaymentId}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-wider text-stone-400">Payment Status</span>
                    <span className={`inline-block px-2 py-0.5 rounded-md font-bold text-[10px] uppercase font-mono ${
                      ord.paymentStatus === 'Paid' || ord.paymentStatus === 'COD (Paid)'
                        ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                        : 'text-amber-800 bg-amber-50 border border-amber-300'
                    }`}>
                      {ord.paymentStatus || (ord.paymentMethod?.toLowerCase().includes('cod') ? 'COD (Pending)' : 'Paid')}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-wider text-stone-400">Shipment Status</span>
                    <span className={`inline-block px-2 py-0.5 rounded-md font-bold text-[10px] uppercase font-mono ${
                      ord.orderStatus === 'Delivered' ? 'text-emerald-700 bg-emerald-50 border border-emerald-100/50' :
                      ord.orderStatus === 'Shipped' ? 'text-indigo-700 bg-indigo-50 border border-indigo-100/50' :
                      'text-amber-700 bg-amber-50 border border-amber-100/50 animate-pulse'
                    }`}>
                      {ord.orderStatus}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-wider text-stone-400">Delivery Service</span>
                    <span className="font-bold text-indigo-600 font-mono flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5" /> Express
                    </span>
                  </div>
                </div>

                {/* Itemized list of products */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-stone-400">
                    Boutique Itemized Statement ({ord.productList.length} item{ord.productList.length > 1 ? 's' : ''})
                  </h4>
                  <div className="divide-y divide-stone-100 border border-stone-150 rounded-2xl overflow-hidden bg-white">
                    {ord.productList.map((item, index) => (
                      <div key={index} className="p-4 flex items-start gap-4 hover:bg-stone-50/30 transition-all">
                        {item.mediaUrl ? (
                          <img
                            src={item.mediaUrl}
                            alt={item.title}
                            className="w-12 h-12 rounded-xl object-cover border border-stone-100 shadow-3xs shrink-0"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-stone-100 text-stone-400 flex items-center justify-center shrink-0">
                            <Gift className="w-5 h-5" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex justify-between items-start gap-2">
                            <h5 className="text-xs font-bold text-stone-800 truncate">
                              {item.title}
                            </h5>
                            <span className="text-xs font-black text-stone-900 font-mono shrink-0">
                              ₹{(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-stone-400 font-semibold">
                            <span>Unit: ₹{item.price.toFixed(2)}</span>
                            <span>•</span>
                            <span>Qty: {item.quantity}</span>
                            {(item.selectedSize || item.selectedColor) && (
                              <>
                                <span>•</span>
                                <span className="text-indigo-600 bg-indigo-50/50 px-1.5 py-0.5 rounded">
                                  {[item.selectedSize, item.selectedColor].filter(Boolean).join(' / ')}
                                </span>
                              </>
                            )}
                          </div>
                          {item.giftNote && (
                            <div className="bg-amber-50/40 border border-amber-100/50 rounded-xl p-2.5 mt-2 text-[10px] text-amber-800 italic font-medium leading-relaxed">
                              <span className="font-bold uppercase not-italic text-[8px] text-amber-600 block mb-0.5 tracking-wider">Gift Message Included</span>
                              "{item.giftNote}"
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shipping Details */}
                <div className="p-5 bg-stone-50 border border-stone-100 rounded-2xl space-y-3 text-left">
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-stone-400 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                    Delivery Address
                  </h4>
                  <div className="space-y-1 text-xs text-stone-600 font-semibold leading-relaxed">
                    <p className="font-extrabold text-stone-900">{ord.shippingDetails.name}</p>
                    <p>{ord.shippingDetails.address}</p>
                    <p>{ord.shippingDetails.city}, PIN {ord.shippingDetails.zipCode}</p>
                    <p className="text-stone-400 pt-1 flex items-center gap-1 font-mono">
                      <Phone className="w-3 h-3" /> {ord.shippingDetails.phone}
                    </p>
                  </div>
                </div>

                {/* Invoice Financial Breakdown */}
                <div className="p-5 bg-indigo-950 text-indigo-200 rounded-2xl space-y-4 text-left">
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-indigo-300">
                    Grand Invoice Settlement Breakdown
                  </h4>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-indigo-300">Statement Item Subtotal</span>
                      <span className="font-mono font-bold text-white">₹{subtotal.toFixed(2)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between items-center text-emerald-300">
                        <span>Aesthetic Coupon / Voucher Discount</span>
                        <span className="font-mono font-bold">-₹{discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="text-indigo-300">Insured Doorstep Shipping & Handling</span>
                      <span className="font-mono font-bold text-white">
                        {shipping > 0 ? `₹${shipping.toFixed(2)}` : 'FREE'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-indigo-400">
                      <span>Includes IGST / SGST (0% GST)</span>
                      <span className="font-mono">₹{taxInclusive.toFixed(2)}</span>
                    </div>
                    <div className="pt-3 border-t border-indigo-900 flex justify-between items-end">
                      <div>
                        <span className="text-xs font-extrabold text-white block">
                          {ord.paymentStatus === 'COD (Pending)' || (ord.paymentMethod?.toLowerCase().includes('cod') && ord.paymentStatus !== 'COD (Paid)' && ord.paymentStatus !== 'Paid')
                            ? 'Amount to Pay on Delivery (COD)'
                            : 'Amount Settled & Paid'}
                        </span>
                        {ord.paymentStatus === 'COD (Pending)' || (ord.paymentMethod?.toLowerCase().includes('cod') && ord.paymentStatus !== 'COD (Paid)' && ord.paymentStatus !== 'Paid') ? (
                          <span className="text-[10px] text-amber-300 font-semibold">Pay Cash or QR on Delivery</span>
                        ) : null}
                      </div>
                      <span className={`text-xl font-black font-mono leading-none ${
                        ord.paymentStatus === 'COD (Pending)' || (ord.paymentMethod?.toLowerCase().includes('cod') && ord.paymentStatus !== 'COD (Paid)' && ord.paymentStatus !== 'Paid')
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}>
                        ₹{ord.totalAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="p-4 bg-stone-50 border-t border-stone-100 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => {
                    window.print();
                  }}
                  className="flex-1 py-2.5 border border-stone-200 hover:bg-stone-100 text-stone-700 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Printer className="w-4 h-4" />
                  <span>Download / Print Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseOrderInvoice}
                  className="flex-1 py-2.5 bg-stone-900 hover:bg-stone-850 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  Close Receipt
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Local status change toast notification */}
      {localToast && (
        <div className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-50 max-w-sm w-full bg-stone-900 text-white rounded-2xl border border-stone-850 p-4.5 shadow-2xl flex items-start gap-3.5 animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className="p-2.5 bg-indigo-600 text-white rounded-xl">
            <Truck className="w-5 h-5 animate-bounce" />
          </div>
          <div className="flex-1 min-w-0 space-y-1.5 text-left">
            <div className="flex justify-between items-start gap-2">
              <h4 className="font-sans font-black text-xs tracking-tight text-white">
                {localToast.message}
              </h4>
              <button
                type="button"
                onClick={() => setLocalToast(null)}
                className="p-0.5 text-stone-400 hover:text-white rounded transition-colors"
                title="Dismiss Alert"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-stone-300 font-medium leading-relaxed">
              {localToast.subtext}
            </p>
            <div className="pt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  handleOpenOrderInvoice(localToast.order);
                  setLocalToast(null);
                }}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] rounded-lg shadow-2xs transition-colors cursor-pointer"
              >
                View Track Details
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('orders');
                  setLocalToast(null);
                }}
                className="px-3 py-1.5 bg-stone-850 hover:bg-stone-800 text-stone-200 font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
              >
                My Orders
              </button>
            </div>
          </div>
        </div>
      )}

      {shareToastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-stone-900 text-white text-xs px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 border border-stone-850 animate-fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold">{shareToastMessage}</span>
        </div>
      )}

      {/* Customer Confirmation Modal */}
      {customerConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-stone-150 p-5 space-y-4 text-left">
            <div className="flex gap-3 items-start">
              <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-sans font-black text-stone-900 text-sm">
                  {customerConfirmModal.title}
                </h4>
                <p className="text-xs text-stone-600 font-medium leading-relaxed">
                  {customerConfirmModal.message}
                </p>
              </div>
            </div>
            <div className="flex gap-2.5 justify-end pt-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setCustomerConfirmModal(null)}
                className="px-3.5 py-1.5 text-xs font-semibold text-stone-500 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  customerConfirmModal.onConfirm();
                  setCustomerConfirmModal(null);
                }}
                className="px-4 py-1.5 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-xs transition-all cursor-pointer"
              >
                Clear History
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Address Modal (Add / Edit Shipping Address) */}
      {isAddressModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-150 space-y-5 my-8 text-left relative animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-sans font-extrabold text-stone-900 text-base">
                    {editingAddressId ? 'Edit Shipping Address' : 'Add New Shipping Address'}
                  </h3>
                  <p className="text-stone-400 text-[11px] font-medium">
                    Saved addresses automatically sync with your checkout delivery details.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseAddressModal}
                className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {addressError && (
              <div className="p-3 bg-rose-50 text-rose-700 text-xs font-bold rounded-xl border border-rose-100 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{addressError}</span>
              </div>
            )}

            <form onSubmit={handleSaveAddressSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-extrabold text-stone-700 uppercase tracking-wider mb-1">
                  Address Label / Nickname *
                </label>
                <input
                  type="text"
                  required
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  placeholder="Home, Office, etc."
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-xs font-bold text-stone-800 focus:bg-white focus:outline-none focus:border-indigo-600 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold text-stone-700 uppercase tracking-wider mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={addrFirstName}
                    onChange={(e) => setAddrFirstName(e.target.value)}
                    placeholder="First Name"
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-xs font-medium text-stone-800 focus:bg-white focus:outline-none focus:border-indigo-600 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-stone-700 uppercase tracking-wider mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={addrLastName}
                    onChange={(e) => setAddrLastName(e.target.value)}
                    placeholder="Last Name"
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-xs font-medium text-stone-800 focus:bg-white focus:outline-none focus:border-indigo-600 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold text-stone-700 uppercase tracking-wider mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    placeholder="Phone Number"
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-xs font-medium text-stone-800 focus:bg-white focus:outline-none focus:border-indigo-600 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-stone-700 uppercase tracking-wider mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={addrEmail}
                    onChange={(e) => setAddrEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-xs font-medium text-stone-800 focus:bg-white focus:outline-none focus:border-indigo-600 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-stone-700 uppercase tracking-wider mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={addrAddress}
                  onChange={(e) => setAddrAddress(e.target.value)}
                  placeholder="Street Address"
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-xs font-medium text-stone-800 focus:bg-white focus:outline-none focus:border-indigo-600 transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-stone-700 uppercase tracking-wider mb-1">
                  Apartment / Suite / Building *
                </label>
                <input
                  type="text"
                  required
                  value={addrApartment}
                  onChange={(e) => setAddrApartment(e.target.value)}
                  placeholder="Apartment, Suite, Building, etc."
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-xs font-medium text-stone-800 focus:bg-white focus:outline-none focus:border-indigo-600 transition-all"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold text-stone-700 uppercase tracking-wider mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    placeholder="City"
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-xs font-medium text-stone-800 focus:bg-white focus:outline-none focus:border-indigo-600 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-stone-700 uppercase tracking-wider mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    value={addrState}
                    onChange={(e) => setAddrState(e.target.value)}
                    placeholder="State"
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-xs font-medium text-stone-800 focus:bg-white focus:outline-none focus:border-indigo-600 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-stone-700 uppercase tracking-wider mb-1">
                    Zip / Pincode *
                  </label>
                  <input
                    type="text"
                    required
                    value={addrZipCode}
                    onChange={(e) => setAddrZipCode(e.target.value)}
                    placeholder="Zip / Pincode"
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-xs font-medium text-stone-800 focus:bg-white focus:outline-none focus:border-indigo-600 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-stone-700 uppercase tracking-wider mb-1">
                  Country *
                </label>
                <input
                  type="text"
                  required
                  value={addrCountry}
                  onChange={(e) => setAddrCountry(e.target.value)}
                  placeholder="Country"
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-xs font-medium text-stone-800 focus:bg-white focus:outline-none focus:border-indigo-600 transition-all"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="addrIsDefaultCheck"
                  checked={addrIsDefault}
                  onChange={(e) => setAddrIsDefault(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded border-stone-300 focus:ring-indigo-500 cursor-pointer"
                />
                <label htmlFor="addrIsDefaultCheck" className="text-xs font-bold text-stone-700 cursor-pointer select-none">
                  Set as my default shipping address
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={handleCloseAddressModal}
                  className="px-4 py-2 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingAddress}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  {isSavingAddress ? 'Saving...' : editingAddressId ? 'Update Address' : 'Save Address'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
