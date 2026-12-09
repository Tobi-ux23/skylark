import React, { useState } from 'react';
import { Trash2, Plus, Minus, CreditCard, Shield, Sparkles, X, Gift, ShoppingBag } from 'lucide-react';
import { CartItem, Product, Coupon } from '../types';

interface RightSidebarProps {
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  products: Product[];
  coupons?: Coupon[];
  onOpenProductDetail: (product: Product) => void;
  onCheckoutSuccess: (details?: any) => void;
  onClose?: () => void;
}

export default function RightSidebar({
  cart,
  setCart,
  products,
  coupons = [],
  onOpenProductDetail,
  onCheckoutSuccess,
  onClose
}: RightSidebarProps) {
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [appliedFixedUnitPrice, setAppliedFixedUnitPrice] = useState<number | null>(null);
  const [appliedFreeShipping, setAppliedFreeShipping] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'apple' | 'google'>('cod');
  const [codPhone, setCodPhone] = useState('9876543210');
  const [codNotes, setCodNotes] = useState('Please call before delivery.');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardName, setCardName] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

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

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const dynamicDiscount = appliedFixedUnitPrice === null && subtotal > 12000 ? subtotal * 0.1 : 0; // Automatic 10% above ₹12,000
  const promoCut = appliedFixedUnitPrice !== null
    ? cart.reduce((sum, item) => sum + (Math.max(0, item.product.price - appliedFixedUnitPrice) * item.quantity), 0)
    : subtotal * promoDiscount;
  const finalDiscount = dynamicDiscount + promoCut;
  const shippingFee = (subtotal === 0 || appliedPromo?.includes('FREESHIP') || appliedFreeShipping) ? 0 : 50.00;
  const total = Math.max(0, subtotal - finalDiscount + shippingFee);

  const applyPromo = (overrideCode?: string) => {
    const code = (overrideCode ?? promoCode).trim().toUpperCase();
    setPromoError('');
    if (!code) {
      setPromoError('Please enter a coupon code.');
      return;
    }

    const matchedCoupon = coupons.find(c => c.code.toUpperCase() === code);
    if (matchedCoupon) {
      if (!matchedCoupon.isActive) {
        setPromoError('This coupon is currently inactive.');
        return;
      }
      if (matchedCoupon.fixedUnitPrice !== undefined) {
        setAppliedPromo(`${matchedCoupon.code} (₹${matchedCoupon.fixedUnitPrice} / product)`);
        setAppliedFixedUnitPrice(matchedCoupon.fixedUnitPrice);
        setAppliedFreeShipping(Boolean(matchedCoupon.freeShipping));
        setPromoDiscount(0);
      } else {
        setAppliedFixedUnitPrice(null);
        setAppliedFreeShipping(Boolean(matchedCoupon.freeShipping));
        setPromoDiscount(matchedCoupon.discount);
        setAppliedPromo(
          matchedCoupon.discount > 0
            ? `${matchedCoupon.code} (${(matchedCoupon.discount * 100).toFixed(0)}% Off)`
            : `${matchedCoupon.code}`
        );
      }
      setPromoCode('');
      return;
    }

    if (code === 'ONLY2RS') {
      setAppliedPromo('ONLY2RS (₹2 / product)');
      setAppliedFixedUnitPrice(2);
      setAppliedFreeShipping(true);
      setPromoDiscount(0);
    } else if (code === 'AESTHETIC20') {
      setAppliedPromo('AESTHETIC20 (20% Off)');
      setAppliedFixedUnitPrice(null);
      setAppliedFreeShipping(false);
      setPromoDiscount(0.20);
    } else if (code === 'FREESHIP') {
      setAppliedPromo('FREESHIP (Free Shipping)');
      setAppliedFixedUnitPrice(null);
      setAppliedFreeShipping(true);
      setPromoDiscount(0);
    } else {
      setPromoError('Invalid promo code. Try: ONLY2RS or AESTHETIC20');
      return;
    }
    setPromoCode('');
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      setIsCheckingOut(false);

      const formattedPaymentMethod = paymentMethod === 'cod' 
        ? 'Cash on Delivery (COD)' 
        : paymentMethod === 'apple' 
        ? 'Apple Pay' 
        : 'Google Pay';
      const formattedPaymentStatus = paymentMethod === 'cod' ? 'COD (Pending)' : 'Paid';

      onCheckoutSuccess({ 
        totalAmount: total,
        discountAmount: finalDiscount,
        shippingFee: shippingFee,
        paymentMethod: formattedPaymentMethod,
        paymentStatus: formattedPaymentStatus
      });
      setCart([]); // Clear cart
    }, 2000);
  };

  // Recommended products for Right Column (matching reference style)
  const recommendedItems = products.slice(4, 6);

  return (
    <div id="skylark-cart-panel" className="w-80 bg-white border-l border-stone-100 flex flex-col h-full shrink-0 select-none overflow-y-auto">
      {/* Cart Header */}
      <div className="p-5 pb-3 border-b border-stone-50/50 flex items-center justify-between">
        <h3 className="font-sans font-bold text-stone-900 tracking-tight text-md">
          My Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
        </h3>
        {onClose ? (
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition-all"
            title="Close Cart"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <span className="text-xs font-semibold text-stone-400 bg-stone-100 px-2 py-0.5 rounded-full">Active</span>
        )}
      </div>

      {/* Cart Item List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[220px]">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
            <div className="p-3 bg-stone-50 rounded-full text-stone-400">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-bold text-stone-700">Your cart is empty</p>
              <p className="text-xs text-stone-400 mt-1 max-w-[180px]">Add gorgeous aesthetic finds from our discovery grid.</p>
            </div>
          </div>
        ) : (
          cart.map((item) => (
            <div key={item.id} className="flex gap-3 bg-stone-50/50 hover:bg-stone-50 p-2.5 rounded-2xl transition-all border border-stone-100/30 group">
              {/* Product Thumbnail */}
              <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-stone-200">
                <img
                  src={item.product.mediaUrls[0]}
                  alt={item.product.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Product Info */}
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-bold text-stone-800 truncate leading-tight">
                    {item.product.title}
                  </h4>
                  {/* Variant Attributes */}
                  <div className="flex flex-wrap gap-1 mt-1">
                    {item.selectedSize && (
                      <span className="text-[9px] bg-stone-100 text-stone-500 font-semibold px-1.5 py-0.2 rounded">
                        Size: {item.selectedSize}
                      </span>
                    )}
                    {item.selectedColor && (
                      <span className="text-[9px] bg-stone-100 text-stone-500 font-semibold px-1.5 py-0.2 rounded">
                        Color: {item.selectedColor}
                      </span>
                    )}
                    {item.giftNote && (
                      <span className="text-[9px] bg-indigo-50 text-indigo-500 font-semibold px-1.5 py-0.2 rounded flex items-center gap-0.5 max-w-[120px] truncate">
                        <Gift className="w-2.5 h-2.5" /> Note
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-xs font-bold text-stone-900 font-mono">
                    ₹{(item.product.price * item.quantity).toFixed(2)}
                  </span>

                  {/* Quantity Control Panel */}
                  <div className="flex items-center bg-white border border-stone-200/50 rounded-lg p-0.5 gap-1.5">
                    <button
                      onClick={() => updateQty(item.id, -1)}
                      className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-50 rounded"
                    >
                      <Minus className="w-2.5 h-2.5" />
                    </button>
                    <span className="text-[11px] font-bold text-stone-800 min-w-[12px] text-center font-mono">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQty(item.id, 1)}
                      className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-50 rounded"
                    >
                      <Plus className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Delete Icon */}
              <button
                onClick={() => removeCartItem(item.id)}
                className="text-stone-300 hover:text-rose-500 self-start p-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Cart Footer Math & Checkout */}
      {cart.length > 0 && (
        <div className="p-4 border-t border-stone-100 bg-stone-50/20 space-y-3.5">
          {/* Promo code entry */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Promo Code (Try ONLY2RS)"
                value={promoCode}
                onChange={(e) => {
                  setPromoCode(e.target.value);
                  if (promoError) setPromoError('');
                }}
                className="flex-1 bg-white border border-stone-200 text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-400 font-medium uppercase"
              />
              <button
                type="button"
                onClick={() => applyPromo()}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer"
              >
                Apply
              </button>
            </div>
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => applyPromo('ONLY2RS')}
                className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100 cursor-pointer"
              >
                ONLY2RS (₹2/item)
              </button>
              <button
                type="button"
                onClick={() => applyPromo('AESTHETIC20')}
                className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-stone-100 border border-stone-200 text-stone-600 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
              >
                AESTHETIC20 (20% Off)
              </button>
            </div>
            {promoError && (
              <p className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg">
                {promoError}
              </p>
            )}
          </div>

          {appliedPromo && (
            <div className="flex justify-between items-center bg-emerald-50 text-emerald-700 text-[10px] font-bold px-3 py-1.5 rounded-xl">
              <span>Applied Promo: {appliedPromo}</span>
              <button
                type="button"
                onClick={() => {
                  setAppliedPromo(null);
                  setPromoDiscount(0);
                  setAppliedFixedUnitPrice(null);
                  setAppliedFreeShipping(false);
                }}
                className="hover:text-emerald-950 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Pricing breakdown */}
          <div className="space-y-1.5 text-xs font-semibold text-stone-500">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-stone-800 font-mono">₹{subtotal.toFixed(2)}</span>
            </div>
            {finalDiscount > 0 && (
              <div className="flex justify-between text-rose-500">
                <span>Discount</span>
                <span className="font-mono">-₹{finalDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="text-stone-800 font-mono">
                {shippingFee === 0 ? 'Free' : `₹${shippingFee.toFixed(2)}`}
              </span>
            </div>
            <div className="border-t border-stone-100 my-1 pt-2 flex justify-between text-sm font-bold text-stone-900">
              <span>Total</span>
              <span className="font-mono text-indigo-600">₹{total.toFixed(2)}</span>
            </div>
          </div>

          {/* Checkout CTA */}
          <button
            onClick={() => setIsCheckingOut(true)}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm py-3 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            Proceed to Checkout
          </button>

          {/* Accepted payment badges */}
          <div className="text-center">
            <p className="text-[9px] text-stone-400 font-bold uppercase tracking-wider mb-2">We Accept</p>
            <div className="flex justify-center gap-1.5 opacity-50 grayscale hover:grayscale-0 hover:opacity-80 transition-all">
              <span className="text-[10px] bg-stone-100 font-bold px-1.5 py-0.5 rounded border border-stone-200">Visa</span>
              <span className="text-[10px] bg-stone-100 font-bold px-1.5 py-0.5 rounded border border-stone-200">MC</span>
              <span className="text-[10px] bg-stone-100 font-bold px-1.5 py-0.5 rounded border border-stone-200">AMEX</span>
              <span className="text-[10px] bg-stone-100 font-bold px-1.5 py-0.5 rounded border border-stone-200">Apple</span>
              <span className="text-[10px] bg-stone-100 font-bold px-1.5 py-0.5 rounded border border-stone-200">Google</span>
            </div>
          </div>
        </div>
      )}

      {/* Suggested & Interactive Add-ons for Side Column */}
      <div className="p-4 border-t border-stone-100 bg-stone-50/50 space-y-4 mt-auto">
        <div>
          <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider mb-3">You Might Also Like</h4>
          <div className="space-y-2.5">
            {recommendedItems.map((prod) => (
              <div
                key={prod.id}
                onClick={() => onOpenProductDetail(prod)}
                className="flex items-center gap-3 bg-white p-2 rounded-xl cursor-pointer hover:shadow-sm border border-stone-100 hover:border-stone-200 transition-all group"
              >
                <div className="w-11 h-11 bg-stone-100 rounded-lg overflow-hidden shrink-0">
                  <img
                    src={prod.mediaUrls[0]}
                    alt={prod.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-all"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h5 className="text-[11px] font-bold text-stone-800 truncate leading-tight group-hover:text-indigo-600 transition-colors">
                    {prod.title}
                  </h5>
                  <p className="text-[10px] text-stone-400 font-medium font-mono mt-0.5">
                    ₹{prod.price.toFixed(2)}
                  </p>
                </div>
                <span className="text-[9px] bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-bold px-2 py-1 rounded-lg shrink-0 transition-colors">
                  View
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Beautiful Club Join Banner */}
        <div className="p-4 bg-stone-900 text-white rounded-2xl relative overflow-hidden shadow-sm">
          <div className="absolute right-[-10px] top-[-10px] opacity-10">
            <Sparkles className="w-20 h-20" />
          </div>
          <p className="text-[9px] font-bold text-stone-400 uppercase tracking-widest mb-1">Skylark Club</p>
          <h5 className="font-bold text-xs mb-2 leading-snug">Get exclusive member-only pricing & free delivery.</h5>
          <button className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold rounded-lg transition-all">
            Join Club
          </button>
        </div>
      </div>

      {/* Stripe / Razorpay Interactive Payment Boilerplate Modal */}
      {isCheckingOut && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-stone-100 animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="p-5 border-b border-stone-100 flex items-center justify-between bg-stone-50">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-500" />
                <h3 className="font-bold text-stone-800 text-sm">Secure Payment Gateway Simulator</h3>
              </div>
              <button
                onClick={() => setIsCheckingOut(false)}
                className="p-1 bg-stone-200/50 hover:bg-stone-200 rounded-full text-stone-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handlePay} className="p-6 space-y-4">
              {/* Payment details summary */}
              <div className="bg-stone-50 p-4 rounded-2xl flex justify-between items-center text-xs border border-stone-100">
                <div>
                  <p className="text-stone-400 font-semibold uppercase tracking-wider text-[9px]">Paying to Skylark Store</p>
                  <p className="text-stone-800 font-bold text-sm mt-0.5">Order #{Math.floor(100000 + Math.random() * 900000)}</p>
                </div>
                <div className="text-right">
                  <p className="text-stone-400 font-semibold uppercase tracking-wider text-[9px]">Total Amount</p>
                  <p className="text-indigo-600 font-extrabold text-base font-mono mt-0.5">₹{total.toFixed(2)}</p>
                </div>
              </div>

              {/* Payment Method Toggle */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`py-2 px-1 text-xs font-bold rounded-xl border transition-all ${
                    paymentMethod === 'cod'
                      ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-500'
                  }`}
                >
                  Cash on Delivery (COD)
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('apple')}
                  className={`py-2 px-1 text-xs font-bold rounded-xl border transition-all ${
                    paymentMethod === 'apple'
                      ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-500'
                  }`}
                >
                  Apple Pay
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('google')}
                  className={`py-2 px-1 text-xs font-bold rounded-xl border transition-all ${
                    paymentMethod === 'google'
                      ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-500'
                  }`}
                >
                  Google Pay
                </button>
              </div>

              {paymentMethod === 'cod' ? (
                /* Cash on Delivery input form fields */
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">Contact Number for COD Verification</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 98765 43210"
                      value={codPhone}
                      onChange={(e) => setCodPhone(e.target.value)}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 font-mono font-semibold text-stone-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">Delivery Instructions (optional)</label>
                    <textarea
                      placeholder="e.g. Please leave package at reception or ring bell"
                      value={codNotes}
                      onChange={(e) => setCodNotes(e.target.value)}
                      rows={2}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 font-semibold text-stone-800 resize-none"
                    />
                  </div>
                  <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-1">
                    <p className="text-[10px] text-indigo-700 font-bold uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="w-3 h-3 shrink-0" />
                      <span>COD Option Selected</span>
                    </p>
                    <p className="text-[9px] text-stone-500 leading-relaxed font-semibold">
                      Please keep exactly ₹{total.toFixed(2)} ready at delivery. UPI QR code payment is also accepted by our shipping agents.
                    </p>
                  </div>
                </div>
              ) : (
                /* Native mobile pay simulator details */
                <div className="py-6 flex flex-col items-center justify-center border border-dashed border-stone-200 rounded-2xl bg-stone-50/50">
                  <div className="p-3 bg-stone-900 text-white rounded-full mb-3 shadow-md">
                    <Sparkles className="w-6 h-6 animate-pulse" />
                  </div>
                  <p className="text-xs font-bold text-stone-800">
                    Pay with {paymentMethod === 'apple' ? 'Apple Pay' : 'Google Pay'}
                  </p>
                  <p className="text-[10px] text-stone-400 mt-1 max-w-[200px] text-center">
                    Simulates standard system pop-up on mobile devices linked with active card credentials.
                  </p>
                </div>
              )}

              {/* Secure statement */}
              <div className="flex gap-2 text-[10px] text-stone-400 font-semibold items-center justify-center bg-stone-50 py-2 rounded-xl border border-stone-100/50">
                <Shield className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span>Sandbox Secure. Real keys or assets are NOT exposed.</span>
              </div>

              {/* Submission Button */}
              <button
                type="submit"
                disabled={isProcessingPayment}
                className={`w-full py-3.5 px-4 rounded-xl text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-all ${
                  isProcessingPayment
                    ? 'bg-indigo-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {isProcessingPayment ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    {paymentMethod === 'cod' ? 'Placing Cash on Delivery Order...' : 'Processing Payment...'}
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    {paymentMethod === 'cod' ? 'Confirm Cash on Delivery Order' : 'Authorize & Authenticate Payment'}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
