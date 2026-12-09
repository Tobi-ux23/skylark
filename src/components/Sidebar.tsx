import React from 'react';
import SkylarkLogo from './SkylarkLogo';
import {
  ShoppingBag,
  Home,
  Grid,
  Tag,
  Sparkles,
  TrendingUp,
  Layers,
  Heart,
  Ticket,
  MapPin,
  Settings,
  HelpCircle,
  Sun,
  Moon,
  X,
  LogOut,
  MessageSquare,
  Briefcase,
  ShieldAlert,
  ArrowLeftRight,
  Globe,
  Clock,
  Bell
} from 'lucide-react';
import { UserProfile } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  currentRole: 'customer' | 'seller' | 'admin';
  setCurrentRole: (role: 'customer' | 'seller' | 'admin') => void;
  onClose?: () => void;
  user: UserProfile | null;
  onLogout: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  isDarkMode,
  setIsDarkMode,
  currentRole,
  setCurrentRole,
  onClose,
  user,
  onLogout
}: SidebarProps) {
  const menuItems = [
    { id: 'home', label: 'Home', icon: Home, section: 'discover' },
    { id: 'deals', label: 'Deals', icon: Tag, section: 'discover', badge: 'Hot' },
    { id: 'new-arrivals', label: 'New Arrivals', icon: Sparkles, section: 'discover' },
    { id: 'collections', label: 'Collections', icon: Layers, section: 'discover' },
    
    { id: 'orders', label: 'My Orders', icon: ShoppingBag, section: 'personal' },
    { id: 'coupons', label: 'Coupons', icon: Ticket, section: 'personal' },
    { id: 'addresses', label: 'Addresses', icon: MapPin, section: 'personal' },
    { id: 'settings', label: 'Account Settings', icon: Settings, section: 'personal' },
  ];

  return (
    <aside id="skylark-sidebar" className="w-full bg-white border-r border-stone-100 flex flex-col h-full shrink-0 select-none z-10 transition-colors">
      {/* Brand Header */}
      <div className="p-5 pb-4 flex items-center justify-between border-b border-stone-50/50">
        <div className="flex items-center gap-3">
          <SkylarkLogo className="w-12 h-12" />
          <div>
            <h1 className="font-sans font-extrabold text-stone-900 tracking-tight text-sm leading-tight">SKYLARK STORE</h1>
            <p className="text-[10px] font-mono text-stone-400 font-medium tracking-wider uppercase mt-0.5">
              {currentRole === 'admin' ? 'Website Admin' : currentRole === 'seller' ? 'Seller Console' : 'Customer Boutique'}
            </p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition-all"
            title="Close Menu"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        
        {/* VIEW 1: ADMIN SIDEBAR CONTROLS */}
        {currentRole === 'admin' && (
          <div className="space-y-1">
            <p className="text-[10px] font-mono font-semibold text-stone-400 uppercase tracking-widest mb-2 px-2">
              Admin Controls
            </p>
            <button
              id="admin-tab-banners"
              onClick={() => setActiveTab('admin-banners')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'admin-banners' || activeTab === 'banners'
                  ? 'bg-stone-900 text-white font-semibold'
                  : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
              }`}
            >
              <Layers className="w-4 h-4 text-stone-400" />
              <span>Manage Home Banners</span>
            </button>
            <button
              id="admin-tab-coupons"
              onClick={() => setActiveTab('admin-coupons')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'admin-coupons'
                  ? 'bg-stone-900 text-white font-semibold'
                  : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
              }`}
            >
              <Ticket className="w-4 h-4 text-stone-400" />
              <span>Flash Sales & Coupons</span>
            </button>
            <button
              id="admin-tab-analytics"
              onClick={() => setActiveTab('admin-analytics')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'admin-analytics'
                  ? 'bg-stone-900 text-white font-semibold'
                  : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
              }`}
            >
              <Briefcase className="w-4 h-4 text-stone-400" />
              <span>Analytics & System Logs</span>
            </button>
            <button
              id="admin-tab-seo"
              onClick={() => setActiveTab('admin-seo')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'admin-seo' || activeTab === 'seo'
                  ? 'bg-stone-900 text-white font-semibold'
                  : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
              }`}
            >
              <Globe className="w-4 h-4 text-stone-400" />
              <span>SEO Settings</span>
            </button>

            {/* Back to storefront simulation */}
            <div className="pt-4 border-t border-stone-100 mt-4">
              <button
                id="role-customer-preview"
                onClick={() => {
                  setCurrentRole('customer');
                  setActiveTab('home');
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold text-stone-700 bg-stone-100 hover:bg-stone-200 transition-all cursor-pointer border border-stone-200"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Preview Storefront</span>
              </button>
            </div>
          </div>
        )}

        {/* VIEW 2: SELLER SIDEBAR CONTROLS */}
        {currentRole === 'seller' && (
          <div className="space-y-1">
            <p className="text-[10px] font-mono font-semibold text-stone-400 uppercase tracking-widest mb-2 px-2">
              Seller Control
            </p>
            <button
              id="seller-tab-dashboard"
              onClick={() => setActiveTab('seller-dashboard')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'seller-dashboard'
                  ? 'bg-indigo-50 text-indigo-600 font-semibold'
                  : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
              }`}
            >
              <Grid className="w-4 h-4 text-stone-400" />
              <span>Overview Dashboard</span>
            </button>
            <button
              id="seller-tab-products"
              onClick={() => setActiveTab('seller-products')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'seller-products'
                  ? 'bg-indigo-50 text-indigo-600 font-semibold'
                  : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
              }`}
            >
              <Layers className="w-4 h-4 text-stone-400" />
              <span>Product Listings</span>
            </button>
            <button
              id="seller-tab-sales"
              onClick={() => setActiveTab('seller-sales')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'seller-sales'
                  ? 'bg-indigo-50 text-indigo-600 font-semibold'
                  : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
              }`}
            >
              <TrendingUp className="w-4 h-4 text-stone-400" />
              <span>Recent Sales</span>
            </button>
            <button
              id="seller-tab-orders"
              onClick={() => setActiveTab('seller-orders')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'seller-orders'
                  ? 'bg-indigo-50 text-indigo-600 font-semibold'
                  : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-stone-400" />
              <span>Manage Orders</span>
            </button>
            <button
              id="seller-tab-feedback"
              onClick={() => setActiveTab('seller-feedback')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'seller-feedback'
                  ? 'bg-indigo-50 text-indigo-600 font-semibold'
                  : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
              }`}
            >
              <MessageSquare className="w-4 h-4 text-stone-400" />
              <span>Feedback & Reviews</span>
            </button>

            {/* Switch Back to Customer Store */}
            <div className="pt-4 border-t border-stone-100 mt-4">
              <button
                id="role-customer-btn"
                onClick={() => {
                  setCurrentRole('customer');
                  setActiveTab('home');
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-indigo-600 bg-indigo-50/50 hover:bg-indigo-50 hover:text-indigo-700 transition-all cursor-pointer border border-dashed border-indigo-200"
              >
                <ShoppingBag className="w-4 h-4 text-indigo-500" />
                <span>Preview Storefront</span>
              </button>
            </div>
          </div>
        )}

        {/* VIEW 3: STANDARD CUSTOMER SIDEBAR CONTROLS */}
        {currentRole === 'customer' && (
          <>
            {/* Discover Menu Section */}
            <div className="space-y-1">
              <p className="text-[10px] font-mono font-semibold text-stone-400 uppercase tracking-widest mb-2 px-2">
                Discover
              </p>
              {menuItems
                .filter((item) => item.section === 'discover')
                .map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`menu-item-${item.id}`}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-600 font-semibold'
                          : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-stone-400'}`} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="text-[10px] bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider scale-90">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>

            {/* Personal Section */}
            <div className="space-y-1">
              <p className="text-[10px] font-mono font-semibold text-stone-400 uppercase tracking-widest mb-2 px-2">
                Personal
              </p>
              {menuItems
                .filter((item) => item.section === 'personal')
                .map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`menu-item-${item.id}`}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-600 font-semibold'
                          : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-stone-400'}`} />
                        <span>{item.label}</span>
                      </div>
                    </button>
                  );
                })}
            </div>

            {/* Quick Portal Switch Shortcut (ONLY visible if the active logged-in user session is Seller or Admin) */}
            {user && (user.role === 'seller' || user.role === 'admin') && (
              <div className="space-y-1">
                <p className="text-[10px] font-mono font-semibold text-stone-400 uppercase tracking-widest mb-2 px-2">
                  System Shortcuts
                </p>
                {user.role === 'admin' ? (
                  <button
                    onClick={() => {
                      setCurrentRole('admin');
                      setActiveTab('admin-banners');
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-stone-800 bg-stone-100 hover:bg-stone-200 transition-all cursor-pointer border border-stone-200"
                  >
                    <Briefcase className="w-4 h-4 text-stone-600" />
                    <span>Return to Admin Panel</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setCurrentRole('seller');
                      setActiveTab('seller-dashboard');
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-indigo-600 bg-indigo-50/70 hover:bg-indigo-50 transition-all cursor-pointer border border-dashed border-indigo-200"
                  >
                    <Grid className="w-4 h-4 text-indigo-500" />
                    <span>Return to Seller Panel</span>
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* User Session Profile Section */}
      {user && (
        <div className="px-4 py-3.5 border-t border-stone-100 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={user.photoUrl || (user.role === 'seller' ? "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%23c5c9ce'/><circle cx='100' cy='82' r='42' fill='%23ffffff'/><path d='M 25 180 C 25 135 55 120 100 120 C 145 120 175 135 175 180 Z' fill='%23ffffff'/></svg>" : "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80")}
              alt={user.displayName}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover ring-2 ring-indigo-50/50"
            />
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-stone-900 truncate leading-none mb-1">{user.displayName}</h4>
              <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                user.role === 'admin' 
                  ? 'bg-stone-900 text-white' 
                  : user.role === 'seller' 
                  ? 'bg-amber-100 text-amber-800' 
                  : 'bg-indigo-50 text-indigo-600'
              }`}>
                {user.role === 'admin' ? 'Manager Admin' : user.role === 'seller' ? 'Seller Admin' : 'Customer'}
              </span>
            </div>
          </div>
          <button
            onClick={onLogout}
            title="Log Out Session"
            className="p-2 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Footer Support and Mode toggles */}
      <div className="p-4 border-t border-stone-100 mt-auto space-y-2">
        <button
          type="button"
          onClick={() => {
            const sellerPhone = "919366440834";
            const message = encodeURIComponent("Hello! I would like to inquire about products on Skylark Boutique.");
            window.open(`https://wa.me/${sellerPhone}?text=${message}`, '_blank');
          }}
          className="w-full flex items-center gap-3 px-3 py-2 text-stone-600 hover:text-emerald-700 hover:bg-emerald-50/70 cursor-pointer rounded-xl transition-all text-left group"
        >
          <MessageSquare className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-semibold">Connect with Seller</span>
          <span className="ml-auto text-[9px] bg-emerald-100 text-emerald-700 font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
            WhatsApp
          </span>
        </button>
        <div className="flex items-center justify-between px-3 py-2 border-t border-stone-50/50 pt-3">
          <div className="flex items-center gap-2">
            {isDarkMode ? (
              <Moon className="w-4 h-4 text-indigo-500" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
            <span className="text-xs font-medium text-stone-600">
              {isDarkMode ? 'Night Mode' : 'Light Mode'}
            </span>
          </div>
          <button
            id="toggle-theme-mode"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`w-10 h-5 rounded-full p-0.5 transition-all relative flex items-center cursor-pointer ${
              isDarkMode ? 'bg-indigo-600' : 'bg-stone-200'
            }`}
          >
            <span
              className={`w-4 h-4 bg-white rounded-full shadow-sm transition-all absolute ${
                isDarkMode ? 'right-0.5' : 'left-0.5'
              }`}
            />
          </button>
        </div>
      </div>
    </aside>
  );
}
