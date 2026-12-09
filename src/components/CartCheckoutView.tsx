import React, { useState } from 'react';
import { 
  Check, 
  Trash2, 
  Plus, 
  Minus, 
  ShieldCheck, 
  Sparkles, 
  ShoppingBag, 
  ArrowRight, 
  MapPin, 
  Phone, 
  Mail, 
  User, 
  ChevronRight, 
  Info, 
  Lock, 
  Coins,
  Star,
  X,
  Tag,
  CreditCard,
  AlertCircle
} from 'lucide-react';
import { CartItem, Product, Coupon, UserProfile, SavedAddressProfile } from '../types';
import { db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { fetchRazorpayStatus, initiateRazorpayCheckout } from '../utils/razorpay';

interface CartCheckoutViewProps {
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  products: Product[];
  onOpenProductDetail: (product: Product) => void;
  onCheckoutSuccess: (details?: {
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
    paymentStatus?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
  }) => void;
  setActiveTab: (tab: string) => void;
  coupons?: Coupon[];
  user: UserProfile | null;
  onUpdateProfile?: (updated: UserProfile) => void;
}

export default function CartCheckoutView({
  cart,
  setCart,
  products,
  onOpenProductDetail,
  onCheckoutSuccess,
  setActiveTab,
  coupons = [],
  user,
  onUpdateProfile
}: CartCheckoutViewProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form Fields State (Cleared out by default, country set to INDIA)
  const [email, setEmail] = useState(user?.email || '');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');

  const [country, setCountry] = useState('INDIA');
  const [address, setAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');

  // Profile management states
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [profileLabelInput, setProfileLabelInput] = useState('');
  const [profileActionError, setProfileActionError] = useState<string | null>(null);
  const [profileActionSuccess, setProfileActionSuccess] = useState<string | null>(null);
  const [isUpdatingProfiles, setIsUpdatingProfiles] = useState(false);
  const [profileIdConfirmingDelete, setProfileIdConfirmingDelete] = useState<string | null>(null);

  // Keep email synced with user's email if available
  React.useEffect(() => {
    if (user?.email) {
      setEmail(user.email);
    }
  }, [user]);

  // Handle selecting a saved address profile
  const handleSelectProfile = (profile: SavedAddressProfile) => {
    setFirstName(profile.firstName);
    setLastName(profile.lastName);
    setPhone(profile.phone);
    setEmail(profile.email);
    setAddress(profile.address);
    setApartment(profile.apartment || '');
    setCity(profile.city);
    setState(profile.state);
    setZipCode(profile.zipCode);
    setActiveProfileId(profile.id);
  };

  // Handle deleting a saved address profile
  const handleDeleteProfile = async (profileId: string) => {
    if (!user) return;
    
    setIsUpdatingProfiles(true);
    setProfileActionError(null);
    setProfileActionSuccess(null);
    
    try {
      const currentAddresses = user.savedAddresses || [];
      const updatedList = currentAddresses.filter(p => p.id !== profileId);
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, { savedAddresses: updatedList }, { merge: true });
      onUpdateProfile?.({ ...user, savedAddresses: updatedList });
      
      if (activeProfileId === profileId) {
        setActiveProfileId(null);
      }
      
      setProfileActionSuccess("Profile deleted successfully.");
      setTimeout(() => setProfileActionSuccess(null), 3000);
    } catch (err: any) {
      setProfileActionError(err.message || "Failed to delete profile.");
      setTimeout(() => setProfileActionError(null), 3000);
    } finally {
      setIsUpdatingProfiles(false);
      setProfileIdConfirmingDelete(null);
    }
  };

  // Handle saving the current form as an address profile
  const handleSaveCurrentAsProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (
      !firstName.trim() || 
      !lastName.trim() || 
      !phone.trim() || 
      !email.trim() || 
      !address.trim() || 
      !apartment.trim() ||
      !city.trim() || 
      !state.trim() || 
      !zipCode.trim()
    ) {
      alert("Please fill out all required Contact and Billing fields first before saving them as a profile.");
      return;
    }

    const currentAddresses = user.savedAddresses || [];
    if (currentAddresses.length >= 15) {
      alert("You can save a maximum of 15 profiles. Please delete one to save a new one.");
      return;
    }

    setIsUpdatingProfiles(true);
    setProfileActionError(null);
    setProfileActionSuccess(null);

    const label = profileLabelInput.trim() || `Profile ${currentAddresses.length + 1}`;

    try {
      const newProfile: SavedAddressProfile = {
        id: Math.random().toString(36).substring(2, 9),
        label,
        firstName,
        lastName,
        phone,
        email,
        address,
        apartment,
        city,
        state,
        zipCode,
        country: 'INDIA'
      };

      const updatedList = [...currentAddresses, newProfile];
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, { savedAddresses: updatedList }, { merge: true });
      onUpdateProfile?.({ ...user, savedAddresses: updatedList });
      
      setActiveProfileId(newProfile.id);
      setProfileLabelInput('');
      setProfileActionSuccess("New checkout profile saved successfully!");
      setTimeout(() => setProfileActionSuccess(null), 3000);
    } catch (err: any) {
      setProfileActionError(err.message || "Failed to save profile.");
      setTimeout(() => setProfileActionError(null), 3000);
    } finally {
      setIsUpdatingProfiles(false);
    }
  };

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [razorpayConfigured, setRazorpayConfigured] = useState<boolean | null>(null);
  const [razorpayMode, setRazorpayMode] = useState<'test' | 'live' | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(true);

  React.useEffect(() => {
    fetchRazorpayStatus().then((status) => {
      setRazorpayConfigured(status.configured);
      setRazorpayMode(status.mode);
    });
  }, []);

  // Promo Code State - No automatic/special discount by default on load
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [appliedFixedUnitPrice, setAppliedFixedUnitPrice] = useState<number | null>(null);
  const [appliedFreeShipping, setAppliedFreeShipping] = useState(false);
  const [promoMessage, setPromoMessage] = useState('');
  const [promoError, setPromoError] = useState('');

  // Final Placed Order details (for step 3 rendering)
  const [placedOrder, setPlacedOrder] = useState<{
    id: string;
    totalAmount: number;
    billingName: string;
    billingPhone: string;
    billingAddress: string;
    paymentMethod: string;
    estimatedDelivery: string;
    razorpayPaymentId?: string;
  } | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);

  // Calculations: Rs 50 shipping fee, no tax, no special discount until promo code is used
  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const finalDiscount = appliedFixedUnitPrice !== null
    ? cart.reduce((sum, item) => sum + (Math.max(0, item.product.price - appliedFixedUnitPrice) * item.quantity), 0)
    : subtotal * promoDiscount;
  const shippingFee = (subtotal === 0 || appliedPromo === 'FREESHIP' || appliedFreeShipping) ? 0 : 50.00;
  const tax = 0; // 0 tax (no taxes charged)
  const total = Math.max(0, subtotal - finalDiscount + shippingFee + tax);

  // Cart operations
  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const nextQty = item.quantity + delta;
        return nextQty > 0 ? { ...item, quantity: nextQty } : item;
      }
      return item;
    }));
  };

  const removeCartItem = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const clearPromo = () => {
    setAppliedPromo(null);
    setPromoDiscount(0);
    setAppliedFixedUnitPrice(null);
    setAppliedFreeShipping(false);
    setPromoMessage('');
    setPromoError('');
  };

  const applyPromo = (overrideCode?: string) => {
    const code = (overrideCode ?? promoCode).trim().toUpperCase();
    setPromoError('');
    if (!code) {
      setPromoError('Please enter a coupon code.');
      return;
    }
    
    // Check dynamic coupons
    const matchedCoupon = coupons.find(c => c.code.toUpperCase() === code);
    
    if (matchedCoupon) {
      if (!matchedCoupon.isActive) {
        setPromoError('This coupon is currently inactive.');
        return;
      }
      setAppliedPromo(matchedCoupon.code);
      if (matchedCoupon.fixedUnitPrice !== undefined) {
        setAppliedFixedUnitPrice(matchedCoupon.fixedUnitPrice);
        setAppliedFreeShipping(Boolean(matchedCoupon.freeShipping));
        setPromoDiscount(0);
        setPromoMessage(
          `Coupon ${matchedCoupon.code} applied! Every product is now ₹${matchedCoupon.fixedUnitPrice.toFixed(2)}${matchedCoupon.freeShipping ? ' + Free Shipping' : ''}.`
        );
      } else {
        setAppliedFixedUnitPrice(null);
        setAppliedFreeShipping(Boolean(matchedCoupon.freeShipping));
        setPromoDiscount(matchedCoupon.discount);
        setPromoMessage(
          matchedCoupon.discount > 0
            ? `Promo ${matchedCoupon.code} applied successfully (${(matchedCoupon.discount * 100).toFixed(0)}% Off)`
            : `Promo ${matchedCoupon.code} applied successfully`
        );
      }
    } else {
      // Fallback
      if (code === 'ONLY2RS') {
        setAppliedPromo('ONLY2RS');
        setAppliedFixedUnitPrice(2);
        setAppliedFreeShipping(true);
        setPromoDiscount(0);
        setPromoMessage('Coupon ONLY2RS applied! Every product is now ₹2.00 + Free Shipping.');
      } else if (code === 'AESTHETIC20') {
        setAppliedPromo('AESTHETIC20');
        setAppliedFixedUnitPrice(null);
        setAppliedFreeShipping(false);
        setPromoDiscount(0.20);
        setPromoMessage('Promo AESTHETIC20 applied successfully (20% Off)');
      } else if (code === 'SKYLARKWELCOME') {
        setAppliedPromo('SKYLARKWELCOME');
        setAppliedFixedUnitPrice(null);
        setAppliedFreeShipping(false);
        setPromoDiscount(0.15);
        setPromoMessage('Promo SKYLARKWELCOME applied successfully (15% Off)');
      } else if (code === 'FREESHIP') {
        setAppliedPromo('FREESHIP');
        setAppliedFixedUnitPrice(null);
        setAppliedFreeShipping(true);
        setPromoDiscount(0);
        setPromoMessage('FREESHIP applied successfully (Free Boutique Shipping)');
      } else {
        setPromoError('Invalid promo code. Try ONLY2RS, AESTHETIC20, or FREESHIP.');
        return;
      }
    }
    setPromoCode('');
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !address.trim() ||
      !apartment.trim() ||
      !city.trim() ||
      !state.trim() ||
      !zipCode.trim()
    ) {
      setCheckoutError('Please fill out all required Contact Information and Billing Address fields.');
      return;
    }

    if (!termsAccepted) {
      setCheckoutError('You must accept the Terms of Service and Privacy Policy to proceed.');
      return;
    }

    const billingName = `${firstName.trim()} ${lastName.trim()}`;
    const billingAddressStr = `${address.trim()}, ${apartment ? apartment.trim() + ', ' : ''}${city.trim()}, ${state.trim()} - ${zipCode.trim()}`;
    const estimatedDelivery = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString([], {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });

    setIsProcessing(true);

    if (paymentMethod === 'razorpay') {
      try {
        const verified = await initiateRazorpayCheckout({
          cart,
          couponCode: appliedPromo,
          customerName: billingName,
          customerEmail: email.trim(),
          customerPhone: phone.trim(),
        });

        const generatedId = `order-${Math.floor(1000 + Math.random() * 9000)}`;
        setPlacedOrder({
          id: generatedId,
          totalAmount: verified.totalInr,
          billingName,
          billingPhone: phone.trim(),
          billingAddress: billingAddressStr,
          paymentMethod: 'Razorpay (Online)',
          estimatedDelivery,
          razorpayPaymentId: verified.razorpayPaymentId,
        });

        onCheckoutSuccess({
          shippingDetails: {
            name: billingName,
            address: `${address.trim()}${apartment ? ', ' + apartment.trim() : ''}${state ? ', ' + state.trim() : ''}`,
            city: city.trim(),
            zipCode: zipCode.trim(),
            phone: phone.trim(),
          },
          customerEmail: email.trim(),
          customerName: billingName,
          totalAmount: verified.totalInr,
          discountAmount: verified.discountAmount,
          shippingFee: verified.shippingFee,
          paymentMethod: 'Razorpay (Online)',
          paymentStatus: 'Paid',
          razorpayOrderId: verified.razorpayOrderId,
          razorpayPaymentId: verified.razorpayPaymentId,
        });
        setCart([]);
        setStep(3);
      } catch (err) {
        setCheckoutError(err instanceof Error ? err.message : 'Razorpay payment failed.');
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    // Cash on Delivery (COD) flow
    const generatedId = `order-${Math.floor(1000 + Math.random() * 9000)}`;
    setPlacedOrder({
      id: generatedId,
      totalAmount: total,
      billingName,
      billingPhone: phone.trim(),
      billingAddress: billingAddressStr,
      paymentMethod: 'Cash on Delivery (COD)',
      estimatedDelivery,
    });

    onCheckoutSuccess({
      shippingDetails: {
        name: billingName,
        address: `${address.trim()}${apartment ? ', ' + apartment.trim() : ''}${state ? ', ' + state.trim() : ''}`,
        city: city.trim(),
        zipCode: zipCode.trim(),
        phone: phone.trim(),
      },
      customerEmail: email.trim(),
      customerName: billingName,
      totalAmount: total,
      discountAmount: finalDiscount,
      shippingFee: shippingFee,
      paymentMethod: 'Cash on Delivery (COD)',
      paymentStatus: 'COD (Pending)',
    });
    setCart([]);
    setIsProcessing(false);
    setStep(3);
  };

  return (
    <div className="max-w-7xl mx-auto px-1 sm:px-4 py-4 sm:py-6 md:py-10 space-y-6 sm:space-y-8 select-none text-left w-full overflow-x-hidden">
      
      {/* 3-Step Header Stepper Indicator (Matching reference mockup style) */}
      <div className="flex flex-col items-center justify-center space-y-3 sm:space-y-4 w-full">
        <div className="flex items-center justify-center w-full max-w-xs sm:max-w-md mx-auto px-1 gap-1.5 sm:gap-4 md:gap-8">
          {/* Step 1: Cart */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div 
              onClick={() => step > 1 && setStep(1)}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs cursor-pointer transition-all shrink-0 ${
                step === 1 
                  ? 'bg-indigo-600 text-white ring-2 sm:ring-4 ring-indigo-100' 
                  : 'bg-emerald-500 text-white'
              }`}
            >
              {step > 1 ? <Check className="w-3.5 h-3.5" /> : '1'}
            </div>
            <span className={`text-[10px] sm:text-xs font-bold tracking-tight whitespace-nowrap ${step === 1 ? 'text-indigo-600' : 'text-stone-500'}`}>Cart</span>
          </div>

          <div className="flex-1 min-w-[12px] max-w-[32px] sm:max-w-[64px] h-0.5 bg-stone-200" />

          {/* Step 2: Checkout */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div 
              onClick={() => step > 2 && setStep(2)}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all shrink-0 ${
                step === 2 
                  ? 'bg-indigo-600 text-white ring-2 sm:ring-4 ring-indigo-100' 
                  : step > 2 
                    ? 'bg-emerald-500 text-white' 
                    : 'bg-stone-100 text-stone-400'
              }`}
            >
              {step > 2 ? <Check className="w-3.5 h-3.5" /> : '2'}
            </div>
            <span className={`text-[10px] sm:text-xs font-bold tracking-tight whitespace-nowrap ${step === 2 ? 'text-indigo-600' : 'text-stone-400'}`}>Checkout</span>
          </div>

          <div className="flex-1 min-w-[12px] max-w-[32px] sm:max-w-[64px] h-0.5 bg-stone-200" />

          {/* Step 3: Confirmation */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div 
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all shrink-0 ${
                step === 3 
                  ? 'bg-indigo-600 text-white ring-2 sm:ring-4 ring-indigo-100' 
                  : 'bg-stone-100 text-stone-400'
              }`}
            >
              3
            </div>
            <span className={`text-[10px] sm:text-xs font-bold tracking-tight whitespace-nowrap ${step === 3 ? 'text-indigo-600' : 'text-stone-400'}`}>Confirmation</span>
          </div>
        </div>

        <div className="text-center px-2">
          <h2 className="font-sans font-extrabold text-xl sm:text-2xl md:text-3xl text-stone-900 tracking-tight">
            {step === 1 ? 'Review Your Selection' : step === 2 ? 'Complete Your Purchase' : 'Order Successfully Placed!'}
          </h2>
          <p className="text-[11px] sm:text-xs text-stone-400 mt-1 font-medium">
            {step === 1 ? 'Verify items in your shopping cart before payment.' : step === 2 ? 'Enter secure delivery and transaction billing details.' : 'Your handcrafted luxury package is registered for premium express delivery.'}
          </p>
        </div>
      </div>

      {step === 3 && placedOrder ? (
        /* STEP 3: FINAL CONFIRMATION */
        <div className="max-w-2xl mx-auto bg-white border border-stone-150 rounded-3xl p-8 shadow-sm space-y-6 animate-in fade-in zoom-in-95 duration-300">
          <div className="flex flex-col items-center text-center space-y-3 pb-6 border-b border-stone-100">
            <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shadow-xs animate-bounce">
              <Check className="w-8 h-8 stroke-[2.5]" />
            </div>
            <h3 className="font-sans font-black text-xl text-stone-900 tracking-tight">SKYLARK STORE Success</h3>
            <p className="text-[10px] bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-bold uppercase tracking-wider font-mono">
              Order ID: {placedOrder.id}
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Order Specifications</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-stone-50 p-5 rounded-2xl border border-stone-100 text-xs">
              <div className="space-y-1">
                <span className="text-stone-400 font-medium">Recipient Name:</span>
                <p className="font-bold text-stone-800">{placedOrder.billingName}</p>
              </div>
              <div className="space-y-1">
                <span className="text-stone-400 font-medium">Contact Phone:</span>
                <p className="font-mono font-bold text-stone-800">{placedOrder.billingPhone}</p>
              </div>
              <div className="col-span-1 md:col-span-2 space-y-1">
                <span className="text-stone-400 font-medium">Shipping Address:</span>
                <p className="font-medium text-stone-800 leading-relaxed">{placedOrder.billingAddress}</p>
              </div>
              <div className="space-y-1">
                <span className="text-stone-400 font-medium">Method of Payment:</span>
                <p className="font-bold text-indigo-600 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  {placedOrder.paymentMethod}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-stone-400 font-medium">Estimated Arrival:</span>
                <p className="font-bold text-emerald-600">{placedOrder.estimatedDelivery}</p>
              </div>
              {placedOrder.razorpayPaymentId && (
                <div className="col-span-1 md:col-span-2 space-y-1 pt-2 border-t border-stone-200/60">
                  <span className="text-stone-400 font-medium">Razorpay Transaction ID:</span>
                  <p className="font-mono font-bold text-emerald-700">{placedOrder.razorpayPaymentId}</p>
                </div>
              )}
            </div>
          </div>

          <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl flex items-start gap-3">
            <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div className="text-xs text-stone-600 space-y-1">
              <p className="font-bold">
                {razorpayMode === 'live' && placedOrder.paymentMethod === 'Razorpay (Online)'
                  ? 'Order Confirmed'
                  : 'Order Successful in Test Mode'}
              </p>
              <p className="leading-relaxed font-medium text-stone-500">
                {razorpayMode === 'live' && placedOrder.paymentMethod === 'Razorpay (Online)'
                  ? 'Your payment has been verified and this order has been saved to your order history.'
                  : 'Reminder: This order was placed in test mode only — it is not ordering or shipping any real product in real life.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              onClick={() => setActiveTab('home')}
              className="flex-1 py-3 text-xs font-bold text-stone-600 hover:text-stone-800 bg-stone-100 hover:bg-stone-200/60 rounded-xl transition-all cursor-pointer text-center"
            >
              Continue Shopping
            </button>
            <button
              onClick={() => {
                setActiveTab('orders');
              }}
              className="flex-1 py-3 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-all cursor-pointer text-center"
            >
              View My Orders
            </button>
          </div>
        </div>
      ) : (
        /* STEP 1 & 2: MULTI-COLUMN DESIGN MATCHING REFERENCE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SIDE COLUMN (Cart Items List in Step 1, Checkout Form in Step 2) */}
          <div className="lg:col-span-7 space-y-6">
            
            {step === 1 ? (
              /* STEP 1 LEFT CONTENT: CART ITEM SPECIFICS */
              <div className="bg-white border border-stone-150 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-stone-100">
                  <h3 className="font-sans font-bold text-stone-900 text-sm">Shopping Basket Items</h3>
                  <span className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)} Items Selected
                  </span>
                </div>

                {cart.length === 0 ? (
                  <div className="py-12 flex flex-col items-center text-center space-y-3">
                    <div className="p-3 bg-stone-50 rounded-full text-stone-400">
                      <ShoppingBag className="w-8 h-8" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-stone-700">Your basket is empty</p>
                      <p className="text-xs text-stone-400 mt-1 max-w-xs mx-auto">
                        Return to our catalog to select premium clothes, luxury gifting sets, or fresh floral arrangements.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('home')}
                      className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                    >
                      Browse Boutique
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-stone-100 space-y-4">
                    {cart.map((item) => (
                      <div key={item.id} className="flex gap-4 pt-4 first:pt-0 group">
                        {/* Thumbnail */}
                        <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 bg-stone-100 border border-stone-100">
                          <img
                            src={item.product.mediaUrls[0]}
                            alt={item.product.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start">
                              <h4 className="text-xs font-extrabold text-stone-800 hover:text-indigo-600 transition-colors cursor-pointer" onClick={() => onOpenProductDetail(item.product)}>
                                {item.product.title}
                              </h4>
                              <div className="text-right pl-2 shrink-0">
                                {appliedFixedUnitPrice !== null && item.product.price > appliedFixedUnitPrice ? (
                                  <div className="flex flex-col items-end">
                                    <span className="text-xs font-mono font-black text-emerald-600">
                                      ₹{(appliedFixedUnitPrice * item.quantity).toFixed(2)}
                                    </span>
                                    <span className="text-[10px] font-mono text-stone-400 line-through">
                                      ₹{(item.product.price * item.quantity).toFixed(2)}
                                    </span>
                                  </div>
                                ) : (
                                  <p className="text-xs font-mono font-bold text-stone-900">
                                    ₹{(item.product.price * item.quantity).toFixed(2)}
                                  </p>
                                )}
                              </div>
                            </div>
                            
                            {/* Variant Labels */}
                            <div className="flex flex-wrap gap-1.5 mt-1.5">
                              {item.selectedSize && (
                                <span className="text-[9px] bg-stone-50 border border-stone-100 text-stone-500 font-bold px-2 py-0.5 rounded-md">
                                  Size: {item.selectedSize}
                                </span>
                              )}
                              {item.selectedColor && (
                                <span className="text-[9px] bg-stone-50 border border-stone-100 text-stone-500 font-bold px-2 py-0.5 rounded-md">
                                  Color: {item.selectedColor}
                                </span>
                              )}
                              {item.giftNote && (
                                <span className="text-[9px] bg-amber-50 text-amber-700 border border-amber-100 font-semibold px-2 py-0.5 rounded-md truncate max-w-[160px]" title={item.giftNote}>
                                  Note: "{item.giftNote}"
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Controls */}
                          <div className="flex justify-between items-center mt-2.5">
                            <div className="flex items-center border border-stone-200 rounded-xl overflow-hidden bg-stone-50">
                              <button
                                onClick={() => updateQty(item.id, -1)}
                                className="p-1.5 text-stone-500 hover:bg-stone-100 transition-colors cursor-pointer"
                                title="Decrease Quantity"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-3 text-xs font-mono font-bold text-stone-800">{item.quantity}</span>
                              <button
                                onClick={() => updateQty(item.id, 1)}
                                className="p-1.5 text-stone-500 hover:bg-stone-100 transition-colors cursor-pointer"
                                title="Increase Quantity"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <button
                              onClick={() => removeCartItem(item.id)}
                              className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                              title="Delete Item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* STEP 2 LEFT CONTENT: ENTIRE SECURE CHECKOUT & PAYMENT METHOD */
              <form onSubmit={handlePlaceOrder} className="space-y-6">
                
                {/* 1. Contact Information Card */}
                <div className="bg-white border border-stone-150 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
                    <span className="w-5 h-5 rounded-full bg-stone-100 text-stone-700 text-[10px] font-bold flex items-center justify-center">1</span>
                    <h3 className="font-sans font-extrabold text-stone-900 text-sm">Contact Information</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">Email Address *</label>
                      <div className="relative">
                        <input
                          type="email"
                          required
                          readOnly={!!user?.email}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className={`w-full border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none focus:border-indigo-500 font-semibold ${
                            user?.email ? 'bg-stone-100/60 text-stone-600 cursor-not-allowed font-bold' : 'bg-stone-50/50 text-stone-800'
                          }`}
                        />
                        <Mail className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3.5" />
                      </div>
                      {user?.email && (
                        <p className="text-[10px] text-emerald-600 mt-1.5 font-bold flex items-center gap-1 animate-in fade-in">
                          <Check className="w-3 h-3" /> Synced with your logged-in account ({user.email})
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">First Name *</label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className="w-full bg-stone-50/50 border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none focus:border-indigo-500 font-semibold text-stone-800"
                          placeholder="First Name"
                        />
                        <User className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3.5" />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">Last Name *</label>
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full bg-stone-50/50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-indigo-500 font-semibold text-stone-800"
                        placeholder="Last Name"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">Phone Number for Verification *</label>
                      <div className="relative">
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full bg-stone-50/50 border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none focus:border-indigo-500 font-mono font-semibold text-stone-800"
                          placeholder="Phone Number"
                        />
                        <Phone className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3.5" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Billing Address Card */}
                <div className="bg-white border border-stone-150 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
                    <span className="w-5 h-5 rounded-full bg-stone-100 text-stone-700 text-[10px] font-bold flex items-center justify-center">2</span>
                    <h3 className="font-sans font-extrabold text-stone-900 text-sm">Billing Address</h3>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">Country *</label>
                      <input
                        type="text"
                        readOnly
                        value="INDIA"
                        className="w-full bg-stone-100/60 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-stone-600 focus:outline-none cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">Street Address *</label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          placeholder="House, Flat number, Apartment name, Street details"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full bg-stone-50/50 border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none focus:border-indigo-500 font-semibold text-stone-800"
                        />
                        <MapPin className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3.5" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">Apartment / Suite / Building *</label>
                        <input
                          type="text"
                          required
                          placeholder="Apartment, Suite, Building, etc."
                          value={apartment}
                          onChange={(e) => setApartment(e.target.value)}
                          className="w-full bg-stone-50/50 border border-stone-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-indigo-500 font-semibold text-stone-800"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">City *</label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full bg-stone-50/50 border border-stone-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-indigo-500 font-semibold text-stone-800"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">State *</label>
                        <input
                          type="text"
                          required
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          className="w-full bg-stone-50/50 border border-stone-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-indigo-500 font-semibold text-stone-800"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">PIN / Zip Code *</label>
                        <input
                          type="text"
                          required
                          value={zipCode}
                          onChange={(e) => setZipCode(e.target.value)}
                          className="w-full bg-stone-50/50 border border-stone-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-indigo-500 font-mono font-bold text-stone-800"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Saved Checkout Profiles (Positioned directly after Billing Address) */}
                {user ? (
                  <div className="bg-white border border-stone-150 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs space-y-4 animate-in fade-in duration-300">
                    <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-indigo-600" />
                        <h3 className="font-sans font-extrabold text-stone-900 text-sm">Saved Checkout Profiles</h3>
                      </div>
                      <span className="text-[10px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full font-bold">
                        {(user.savedAddresses || []).length} Saved Profile{(user.savedAddresses || []).length === 1 ? '' : 's'}
                      </span>
                    </div>

                    {(user.savedAddresses || []).length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {(user.savedAddresses || []).map((profile, index) => {
                          const isActive = activeProfileId === profile.id;
                          const isConfirmingDelete = profileIdConfirmingDelete === profile.id;
                          return (
                            <div
                              key={profile.id}
                              onClick={() => {
                                if (!isConfirmingDelete) {
                                  handleSelectProfile(profile);
                                }
                              }}
                              className={`relative p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                                isActive
                                  ? 'border-indigo-600 bg-indigo-50/30 shadow-xs'
                                  : 'border-stone-150 hover:border-stone-300 bg-stone-50/30'
                              }`}
                            >
                              <div className="flex justify-between items-center gap-2 mb-1">
                                <div className="flex items-center gap-1 min-w-0 max-w-[70%]">
                                  <span className="text-[10px] bg-white border border-stone-200 px-2 py-0.5 rounded-full font-bold text-stone-700 truncate">
                                    {profile.label}
                                  </span>
                                  {index === 0 && (
                                    <span className="inline-flex items-center gap-0.5 text-[8px] bg-amber-50 border border-amber-200 text-amber-700 px-1.5 py-0.5 rounded-full font-extrabold shrink-0" title="Default Profile">
                                      <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-500 stroke-[2.5]" /> Default
                                    </span>
                                  )}
                                </div>
                                
                                {isConfirmingDelete ? (
                                  <div className="flex items-center gap-1 animate-in fade-in zoom-in duration-150">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteProfile(profile.id);
                                      }}
                                      className="text-white bg-rose-600 hover:bg-rose-700 px-1.5 py-0.5 rounded-md text-[9px] font-bold cursor-pointer whitespace-nowrap transition-all"
                                      title="Confirm Delete"
                                    >
                                      Delete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setProfileIdConfirmingDelete(null);
                                      }}
                                      className="text-stone-500 hover:text-stone-800 bg-stone-100 hover:bg-stone-200 px-1.5 py-0.5 rounded-md text-[9px] font-bold cursor-pointer transition-all"
                                      title="Cancel"
                                    >
                                      No
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setProfileIdConfirmingDelete(profile.id);
                                    }}
                                    className="text-stone-400 hover:text-rose-600 p-0.5 rounded-md hover:bg-rose-50 transition-all cursor-pointer"
                                    title="Delete Profile"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                              <p className="font-sans font-extrabold text-stone-800 text-xs truncate">
                                {profile.firstName} {profile.lastName}
                              </p>
                              <p className="text-[10px] font-semibold text-stone-500 font-mono mt-0.5">
                                {profile.phone}
                              </p>
                              <p className="text-[10px] text-stone-400 truncate mt-1">
                                {profile.address}, {profile.city}
                              </p>

                              {isActive && !isConfirmingDelete && (
                                <span className="absolute bottom-2 right-2 w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center text-white scale-90 shadow-xs">
                                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Feedback Messages */}
                    {profileActionSuccess && (
                      <p className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 p-2.5 rounded-xl animate-in fade-in">
                        {profileActionSuccess}
                      </p>
                    )}
                    {profileActionError && (
                      <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-100 p-2.5 rounded-xl animate-in fade-in">
                        {profileActionError}
                      </p>
                    )}

                    {/* Add/Save Current Form as Profile (Only if under limit) */}
                    {(user.savedAddresses || []).length < 15 && (
                      <div className="bg-stone-50/50 border border-stone-150 p-4 rounded-2xl space-y-3">
                        <div className="flex flex-col sm:flex-row gap-2 items-end sm:items-center justify-between">
                          <div className="space-y-1 w-full sm:max-w-xs">
                            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                              Save Current Details as Profile
                            </span>
                            <input
                              type="text"
                              value={profileLabelInput}
                              onChange={(e) => setProfileLabelInput(e.target.value)}
                              placeholder="Profile Name (Home, Office, etc.)"
                              className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500 font-semibold text-stone-800 placeholder-stone-300"
                            />
                          </div>
                          <button
                            type="button"
                            disabled={isUpdatingProfiles}
                            onClick={handleSaveCurrentAsProfile}
                            className="bg-stone-900 hover:bg-stone-800 text-white font-sans font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-xs flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                          >
                            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                            Save Profile
                          </button>
                        </div>
                        <p className="text-[10px] text-stone-400 font-medium">
                          Quick Tip: Fill out the contact and billing address details above, type a label name, then click Save Profile.
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-stone-50 border border-stone-150 rounded-3xl p-6 text-center space-y-2">
                    <Info className="w-6 h-6 text-indigo-600 mx-auto" />
                    <p className="text-xs font-bold text-stone-700">Manage Saved Checkout Profiles</p>
                    <p className="text-[10px] text-stone-400 max-w-md mx-auto font-medium">
                      Log in to your secure account to save up to 3 separate checkout address profiles for 1-click convenience!
                    </p>
                  </div>
                )}

                {/* 3. Payment Method Card (Razorpay Online & COD) */}
                <div className="bg-white border border-stone-150 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-stone-100 text-stone-700 text-[10px] font-bold flex items-center justify-center">3</span>
                      <h3 className="font-sans font-extrabold text-stone-900 text-sm">Payment Method</h3>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                      Razorpay Secured
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('razorpay');
                        setCheckoutError(null);
                      }}
                      className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                        paymentMethod === 'razorpay'
                          ? 'border-indigo-600 bg-indigo-50/40 text-indigo-700 shadow-3xs'
                          : 'border-stone-200 hover:bg-stone-50 text-stone-500'
                      }`}
                    >
                      <CreditCard className="w-6 h-6 stroke-[1.8]" />
                      <div className="text-center">
                        <p className="text-xs font-bold leading-tight">Razorpay Online</p>
                        <p className="text-[9px] text-stone-400 mt-0.5">UPI, Cards, NetBanking</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('cod');
                        setCheckoutError(null);
                      }}
                      className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                        paymentMethod === 'cod'
                          ? 'border-indigo-600 bg-indigo-50/40 text-indigo-700 shadow-3xs'
                          : 'border-stone-200 hover:bg-stone-50 text-stone-500'
                      }`}
                    >
                      <Coins className="w-6 h-6 stroke-[1.8]" />
                      <div className="text-center">
                        <p className="text-xs font-bold leading-tight">Cash on Delivery</p>
                        <p className="text-[9px] text-stone-400 mt-0.5">Pay in Cash or UPI at door</p>
                      </div>
                    </button>
                  </div>

                  {/* Payment Info Body */}
                  <div className="p-4 bg-stone-50 rounded-2xl border border-stone-150/70 space-y-3">
                    {paymentMethod === 'razorpay' ? (
                      <div className="space-y-2.5 text-left">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-[10px] font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md uppercase tracking-wider flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Razorpay Standard Checkout
                          </span>
                          <span className="text-xs font-mono font-black text-stone-900">
                            Pay ₹{total.toFixed(2)}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500 font-medium leading-relaxed">
                          Clicking Pay opens Razorpay with <strong>UPI</strong>, <strong>Cards</strong>, and <strong>NetBanking</strong> only, backed by server-side signature verification.
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {['UPI QR / Apps', 'Visa / Mastercard', 'RuPay', 'NetBanking'].map((label) => (
                            <span
                              key={label}
                              className="text-[9px] font-bold bg-white border border-stone-200 text-stone-600 px-2 py-0.5 rounded-md"
                            >
                              {label}
                            </span>
                          ))}
                        </div>

                        {razorpayConfigured === false && (
                          <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-[11px] text-amber-800 font-medium">
                            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <span>
                              Razorpay keys are not configured yet. Add <strong className="font-mono">RAZORPAY_KEY_ID</strong> and <strong className="font-mono">RAZORPAY_KEY_SECRET</strong> in Settings → Secrets to activate live Razorpay payments, or select Cash on Delivery.
                            </span>
                          </div>
                        )}
                        {razorpayConfigured === true && razorpayMode === 'test' && (
                          <div className="mt-2 p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl flex items-start gap-2 text-[11px] text-indigo-900 font-medium">
                            <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                            <span>
                              <strong>Test Mode Active:</strong> This payment is running in test mode only — no real money will be charged and no real product will be ordered.
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* COD Payment Detail */
                      <div className="space-y-1.5 text-left">
                        <div className="flex items-center gap-1 text-indigo-700 text-xs font-bold uppercase tracking-wider">
                          <Sparkles className="w-4 h-4 text-amber-500" />
                          <span>Cash on Delivery Selected</span>
                        </div>
                        <p className="text-[10px] text-stone-500 leading-relaxed font-semibold">
                          No instant online transfer required. Please keep exactly <strong className="text-indigo-600">₹{total.toFixed(2)}</strong> in cash or UPI QR ready when our courier partner arrives at your address. Verified delivery signature is required.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Terms of Service and Privacy Policy */}
                <div className="bg-white border border-stone-150 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-1 w-4 h-4 text-indigo-600 border-stone-300 rounded focus:ring-indigo-500"
                    />
                    <span className="text-[11px] text-stone-500 font-semibold leading-relaxed">
                      I agree to the Terms of Service and Privacy Policy. Hand-arranged bespoke items are final sale.
                    </span>
                  </label>

                  {checkoutError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-xs text-rose-700 font-semibold">
                      <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      <span>{checkoutError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-extrabold text-sm rounded-2xl shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <span>{paymentMethod === 'razorpay' ? 'Processing Razorpay Payment...' : 'Placing Order...'}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 text-indigo-200" />
                        <span>{paymentMethod === 'razorpay' ? `Pay ₹${total.toFixed(2)} with Razorpay` : 'Place Cash on Delivery Order'}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* RIGHT SIDE COLUMN: DYNAMIC ORDER SUMMARY CARD (Visible in Step 1 & 2) */}
          <div className="lg:col-span-5 bg-white border border-stone-150 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs space-y-6">
            
            <div className="pb-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="font-sans font-bold text-stone-900 text-sm">Order Summary</h3>
              <span className="text-[10px] font-mono font-bold text-stone-400 bg-stone-50 border border-stone-100 px-2 py-0.5 rounded-md">
                Secure SSL Verification
              </span>
            </div>

            {/* Item Miniatures list */}
            <div className="space-y-3.5 max-h-[160px] overflow-y-auto pr-2 scrollbar-none">
              {cart.length === 0 ? (
                <p className="text-xs text-stone-400 font-semibold italic text-center py-4">No items chosen yet.</p>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-stone-100">
                      <img
                        src={item.product.mediaUrls[0]}
                        alt={item.product.title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-[11px] font-extrabold text-stone-700 truncate">{item.product.title}</h4>
                      <p className="text-[9px] font-bold text-stone-400">Qty: {item.quantity} {item.selectedSize ? `| Size: ${item.selectedSize}` : ''}</p>
                    </div>
                    <div className="text-right shrink-0">
                      {appliedFixedUnitPrice !== null && item.product.price > appliedFixedUnitPrice ? (
                        <div className="flex flex-col items-end">
                          <span className="text-xs font-mono font-black text-emerald-600">
                            ₹{(appliedFixedUnitPrice * item.quantity).toFixed(2)}
                          </span>
                          <span className="text-[9px] font-mono text-stone-400 line-through">
                            ₹{(item.product.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs font-mono font-bold text-stone-800">
                          ₹{(item.product.price * item.quantity).toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Promo Code Entry Form */}
            {step < 3 && (
              <div className="space-y-2.5 pt-4 border-t border-stone-100">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter coupon code (Try ONLY2RS)"
                    value={promoCode}
                    onChange={(e) => {
                      setPromoCode(e.target.value);
                      if (promoError) setPromoError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        applyPromo();
                      }
                    }}
                    className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-500 uppercase"
                  />
                  <button
                    type="button"
                    onClick={() => applyPromo()}
                    className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Apply
                  </button>
                </div>

                {/* Quick-apply active coupon chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[9px] font-bold text-stone-400 uppercase tracking-wider flex items-center gap-1">
                    <Tag className="w-3 h-3" /> Coupons:
                  </span>
                  {coupons.filter(c => c.isActive).map((c) => {
                    const isApplied = appliedPromo === c.code;
                    const badgeLabel = c.fixedUnitPrice !== undefined
                      ? `₹${c.fixedUnitPrice} Only`
                      : c.discount > 0
                        ? `${(c.discount * 100).toFixed(0)}% Off`
                        : 'Free Ship';
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => applyPromo(c.code)}
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg border transition-all cursor-pointer ${
                          isApplied
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                            : c.fixedUnitPrice !== undefined
                              ? 'bg-amber-50/80 border-amber-200 text-amber-800 hover:bg-amber-100'
                              : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700'
                        }`}
                        title={c.description}
                      >
                        {c.code} ({badgeLabel})
                      </button>
                    );
                  })}
                  {!coupons.some(c => c.code.toUpperCase() === 'FREESHIP') && (
                    <button
                      type="button"
                      onClick={() => applyPromo('FREESHIP')}
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg border transition-all cursor-pointer ${
                        appliedPromo === 'FREESHIP'
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                          : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700'
                      }`}
                    >
                      FREESHIP (Free Ship)
                    </button>
                  )}
                </div>

                {promoError && (
                  <p className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2.5 py-1.5 border border-rose-100 rounded-xl">
                    {promoError}
                  </p>
                )}

                {appliedPromo && (
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-indigo-700 bg-indigo-50/60 px-2.5 py-2 border border-indigo-100 rounded-xl">
                    <span>{promoMessage}</span>
                    <button
                      type="button"
                      onClick={clearPromo}
                      className="p-0.5 text-indigo-400 hover:text-indigo-800 rounded cursor-pointer shrink-0"
                      title="Remove coupon"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Subtotal metrics list */}
            <div className="space-y-2.5 pt-4 border-t border-stone-100 text-xs">
              <div className="flex justify-between items-center text-stone-500 font-semibold">
                <span>Subtotal</span>
                <span className="font-mono font-bold text-stone-800">₹{subtotal.toFixed(2)}</span>
              </div>
              
              {finalDiscount > 0 && (
                <div className="flex justify-between items-center text-indigo-600 font-bold bg-indigo-50/30 px-2 py-1.5 rounded-lg border border-indigo-100/50">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Special Discount</span>
                  </span>
                  <span className="font-mono">-₹{finalDiscount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between items-center text-stone-500 font-semibold">
                <span>Shipping Fee</span>
                {shippingFee === 0 ? (
                  <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md uppercase text-[9px] tracking-wider">Free Shipping</span>
                ) : (
                  <span className="font-mono font-bold text-stone-800">₹{shippingFee.toFixed(2)}</span>
                )}
              </div>

              <div className="flex justify-between items-center text-stone-500 font-semibold">
                <span>GST Tax</span>
                <span className="font-mono font-bold text-stone-800">₹0.00</span>
              </div>

              <div className="flex justify-between items-center text-stone-900 font-black text-sm pt-3 border-t border-dashed border-stone-200">
                <span>Estimated Total</span>
                <span className="font-mono text-base text-stone-950">₹{total.toFixed(2)}</span>
              </div>
            </div>

            {/* Stepper controls */}
            {step === 1 && (
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => setStep(2)}
                className="w-full mt-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === 2 && (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full mt-2 py-3 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-600 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
              >
                <span>Back to Cart Items</span>
              </button>
            )}

            {/* Trust Badges */}
            <div className="pt-4 border-t border-stone-100 flex flex-col gap-2.5 text-[9px] text-stone-400 font-semibold">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Encrypted secure socket gateway link.</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-indigo-500 shrink-0" />
                <span>Payments handled directly via official bhim-upi / COD portals.</span>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
