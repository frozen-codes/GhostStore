
export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  SELLER = 'SELLER'
}

export interface StoreProfile {
  id: string;
  name: string;
  ownerName: string;
  category: string;
  location: string;
  isVerified: boolean;
  qrCodeUrl: string;
  timings: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  sellerId: string;
  rating: number;
  reviews: number;
  distance: number; // in km
  isPreOrder: boolean; // Feature 12
}

export interface ScannedProduct {
  tempId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  tags: string[];
  boundingBox?: number[]; // [ymin, xmin, ymax, xmax] (0-1000 scale)
  cropImage?: string; // Base64 of the specific item
  isDuplicate?: boolean;
  duplicateOfId?: string;
  selectedAction: 'ADD_NEW' | 'MERGE_STOCK' | 'IGNORE';
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: 'PENDING' | 'CONFIRMED' | 'ASSIGNED_DELIVERY' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  date: string;
  type: 'ONLINE' | 'OFFLINE';
  customerName: string;
  deliveryPartnerId?: string;
}

export interface SalesData {
  date: string;
  online: number;
  offline: number;
}

export interface DeliveryPartner {
  id: string;
  name: string;
  ratePerKm: number;
  rating: number;
  available: boolean;
}

export interface AdCampaign {
  id: string;
  productId: string;
  budget: number;
  active: boolean;
  impressions: number;
}

export type ViewState = 
  | 'HOME' 
  | 'PRODUCT_DETAILS' 
  | 'CART' 
  | 'PROFILE' 
  | 'SELLER_DASHBOARD' 
  | 'SELLER_INVENTORY' 
  | 'SELLER_ORDERS' 
  | 'SELLER_ANALYTICS'
  | 'SELLER_POS'
  | 'SELLER_MARKETING' // Feature 13
  | 'SELLER_COMMUNITY' // Feature 17
  | 'SELLER_DELIVERY'; // Feature 8
