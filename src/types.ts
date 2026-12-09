export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: 'Clothing' | 'Gifts' | 'Bouquets' | 'Aesthetic';
  stock: number;
  mediaUrls: string[];
  videoUrl?: string;
  isHighlighted?: boolean;
  variants: {
    sizes?: string[];
    colors?: string[];
    hasPersonalizedNote?: boolean;
  };
  rating?: number;
  reviewsCount?: number;
  sellerId: string;
  createdAt: string;
}

export interface CartItem {
  id: string; // unique for item + variants combination
  product: Product;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  giftNote?: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  productList: {
    productId: string;
    title: string;
    quantity: number;
    price: number;
    selectedSize?: string;
    selectedColor?: string;
    giftNote?: string;
    mediaUrl?: string;
  }[];
  totalAmount: number;
  paymentMethod?: string;
  paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'COD (Pending)' | 'COD (Paid)';
  orderStatus: 'Processing' | 'Accepted' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled';
  shippingDetails: {
    name: string;
    address: string;
    city: string;
    zipCode: string;
    phone: string;
  };
  timestamp: string;
  discountAmount?: number;
  shippingFee?: number;
  customerCleared?: boolean;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
}

export interface SavedAddressProfile {
  id: string;
  label: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  address: string;
  apartment?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  role: 'customer' | 'seller' | 'admin';
  displayName: string;
  photoUrl?: string;
  shippingAddress?: {
    name: string;
    address: string;
    city: string;
    zipCode: string;
    phone: string;
  };
  savedAddresses?: SavedAddressProfile[];
}

export interface PromoSlide {
  id: number;
  tag: string;
  title: string;
  desc: string;
  buttonText: string;
  actionCategory?: 'Clothing' | 'Gifts' | 'Bouquets' | 'Aesthetic' | 'All';
  actionTab?: string;
  gradient: string;
  isDark: boolean;
  iconName: 'Sparkles' | 'ShoppingBag' | 'Gift' | 'Tag' | 'TrendingUp';
  image?: string;
  isActive: boolean;
}

export interface Coupon {
  code: string;
  discount: number;
  description: string;
  isActive: boolean;
  fixedUnitPrice?: number;
  freeShipping?: boolean;
}

export interface CodeFile {
  name: string;
  path: string;
  language: string;
  content: string;
  description: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  orderId: string;
  rating: number;
  text: string;
  author: string;
  date: string;
  recommended: boolean;
  tags?: string[];
  reply?: string;
  replyDate?: string;
}

export interface SEOSettings {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogUrl: string;
  twitterCard: 'summary' | 'summary_large_image';
}

export interface AppNotification {
  id: string;
  title?: string;
  text: string;
  date: string;
  read: boolean;
  type?: 'order' | 'system' | 'seller_alert' | 'broadcast';
  recipientRole?: 'customer' | 'seller' | 'all';
  targetUserId?: string;
  orderId?: string;
  createdAt?: string;
}
