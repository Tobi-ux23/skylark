import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Store, Shield, Sparkles, MessageSquare, ArrowRight } from 'lucide-react';
import { Product } from '../types';

interface Message {
  id: string;
  sender: 'user' | 'seller';
  text: string;
  timestamp: string;
}

interface SellerChatViewProps {
  products: Product[];
  onOpenProductDetail: (p: Product) => void;
}

export default function SellerChatView({ products, onOpenProductDetail }: SellerChatViewProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-1',
      sender: 'seller',
      text: 'Namaste! Welcome to the SKYLARK STORE Direct Desk. 🌟 I am your dedicated store coordinator.',
      timestamp: '12:45 PM',
    },
    {
      id: 'msg-2',
      sender: 'seller',
      text: 'How can I assist you with your orders, custom sizes, or hand-picked products today?',
      timestamp: '12:45 PM',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto Scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSendMessage = (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // Simulate seller smart reply
    setTimeout(() => {
      setIsTyping(false);
      let replyText = "Thank you for reaching out to Skylark Portal support! Our coordinators are reviewing your message and will respond with live details within 5-10 minutes. Feel free to explore more designs in the meantime!";

      const normalized = textToSend.toLowerCase();
      if (normalized.includes('order') || normalized.includes('status')) {
        replyText = "We'll check that order for you right away! Since we have integrated with secure Firebase transit logs, you can track current progress live in 'My Orders'. Is there a specific Order ID you would like me to lookup?";
      } else if (normalized.includes('cod') || normalized.includes('cash')) {
        replyText = "Yes! We support 100% Secure Cash on Delivery (COD) for all pin codes. You can select the Cash on Delivery option during checkout, and pay in cash or UPI QR code directly to the courier when your hand-crafted package arrives.";
      } else if (normalized.includes('custom') || normalized.includes('size') || normalized.includes('dimension')) {
        replyText = "Absolutely! Skylark Portal specializes in tailored bespoke adjustments. You can specify custom sizes, measurements, and premium sleeve alterations in the product customization note. No extra charges apply!";
      } else if (normalized.includes('coupon') || normalized.includes('discount')) {
        replyText = "Excellent timing! You can use code 'SKYLARKWELCOME' to save ₹800 on your next order, or 'AESTHETIC20' for 20% off apparel and premium floral models. Apply them in your cart panel!";
      } else if (normalized.includes('price') || normalized.includes('cost')) {
        replyText = "All prices are in Indian Rupees (₹) and include standard boutique taxes. Shipping is completely free on orders over ₹8,000!";
      }

      const sellerMsg: Message = {
        id: `seller-${Date.now()}`,
        sender: 'seller',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, sellerMsg]);
    }, 1200);
  };

  const quickQuestions = [
    { text: 'Is custom sizing available for garments?', label: 'Bespoke Sizing' },
    { text: 'Do you offer Cash on Delivery (COD)?', label: 'Cash on Delivery (COD)' },
    { text: 'Are there active discount coupons available?', label: 'Promo Coupons' },
    { text: 'How do I track my active order shipment?', label: 'Order Support' },
  ];

  return (
    <div className="bg-white border border-stone-150 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs flex flex-col md:flex-row h-[600px] md:h-[550px] text-left">
      {/* Left pane: Seller Agent info */}
      <div className="w-full md:w-64 bg-stone-50 border-b md:border-b-0 md:border-r border-stone-150 p-3.5 sm:p-6 flex flex-col justify-between shrink-0">
        <div className="space-y-3 sm:space-y-5">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%23c5c9ce'/><circle cx='100' cy='82' r='42' fill='%23ffffff'/><path d='M 25 180 C 25 135 55 120 100 120 C 145 120 175 135 175 180 Z' fill='%23ffffff'/></svg>"
                alt="Seller Coordinator"
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border border-indigo-200"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-emerald-500 border-2 border-white rounded-full" />
            </div>
            <div>
              <h4 className="font-sans font-bold text-stone-800 text-xs sm:text-sm">Skylark Coordinator</h4>
              <p className="text-[9px] sm:text-[10px] text-stone-400 font-bold uppercase tracking-wider">Live Desk Agent</p>
            </div>
          </div>

          <div className="hidden sm:block space-y-2.5 pt-3 sm:pt-4 border-t border-stone-200/60">
            <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Shop Bio</p>
            <p className="text-xs text-stone-600 leading-relaxed font-medium">
              Welcome to <strong>SKYLARK STORE</strong>. We curate premium boutique apparel, natural hand-crafted bouquets, and aesthetic collector items.
            </p>
          </div>

          <div className="p-2.5 sm:p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl space-y-1.5 sm:space-y-2">
            <div className="flex items-center gap-1.5 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              <span>WhatsApp Connect</span>
            </div>
            <p className="hidden sm:block text-[10px] text-stone-600 leading-relaxed font-medium">
              Want to chat on WhatsApp instead? Click below to start a direct message with our seller!
            </p>
            <button
              type="button"
              onClick={() => {
                const sellerPhone = "919366440834";
                const message = encodeURIComponent("Hello! I would like to inquire about products on Skylark Boutique.");
                window.open(`https://wa.me/${sellerPhone}?text=${message}`, '_blank');
              }}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-1.5 sm:py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Chat on WhatsApp</span>
            </button>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 text-[9px] text-stone-400 font-semibold bg-white p-2.5 rounded-xl border border-stone-100">
          <Shield className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span>Fully encrypted connection.</span>
        </div>
      </div>

      {/* Right pane: Chat thread */}
      <div className="flex-1 flex flex-col min-h-0 bg-white">
        {/* Thread Header */}
        <div className="px-5 py-3.5 border-b border-stone-100 flex items-center justify-between bg-stone-50/50 shrink-0">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-600 animate-bounce" />
            <span className="text-xs font-bold text-stone-800 font-mono">Channel #direct-merchant</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const sellerPhone = "919366440834";
                const message = encodeURIComponent("Hello! I would like to inquire about products on Skylark Boutique.");
                window.open(`https://wa.me/${sellerPhone}?text=${message}`, '_blank');
              }}
              className="text-[10px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer shadow-3xs"
            >
              <MessageSquare className="w-3 h-3" />
              <span>WhatsApp</span>
            </button>
            <span className="text-[9px] bg-emerald-50 text-emerald-600 border border-emerald-100 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Response time: &lt; 2 min
            </span>
          </div>
        </div>

        {/* Message scroll area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 max-w-[85%] ${
                m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 ${
                  m.sender === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-stone-150 text-stone-600 border border-stone-200'
                }`}
              >
                {m.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Store className="w-3.5 h-3.5" />}
              </div>
              <div className="space-y-1">
                <div
                  className={`rounded-2xl px-4 py-2.5 text-xs font-medium leading-relaxed shadow-3xs ${
                    m.sender === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'bg-stone-50 border border-stone-150 text-stone-800 rounded-tl-none'
                  }`}
                >
                  {m.text}
                </div>
                <p className="text-[9px] text-stone-400 font-bold font-mono tracking-wider px-1 text-right">
                  {m.timestamp}
                </p>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-full bg-stone-150 text-stone-600 border border-stone-200 flex items-center justify-center text-xs">
                <Store className="w-3.5 h-3.5" />
              </div>
              <div className="bg-stone-50 border border-stone-150 rounded-2xl rounded-tl-none px-4 py-3 shadow-3xs">
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-stone-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-stone-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-stone-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Quick Questions suggestion row */}
        <div className="px-5 py-2 border-t border-stone-100 bg-stone-50/30 flex items-center gap-2 overflow-x-auto shrink-0 scrollbar-none">
          <span className="text-[9px] font-bold text-stone-400 uppercase tracking-wider shrink-0 mr-1">Suggested:</span>
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q.text)}
              className="text-[10px] font-bold text-indigo-600 bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100/60 rounded-lg px-2.5 py-1 shrink-0 transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>{q.label}</span>
              <ArrowRight className="w-2.5 h-2.5" />
            </button>
          ))}
        </div>

        {/* Input box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }}
          className="p-3.5 border-t border-stone-100 flex items-center gap-2 bg-stone-50/50 shrink-0"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your question to Skylark Store Seller..."
            className="flex-1 bg-white border border-stone-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="submit"
            className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all cursor-pointer shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
