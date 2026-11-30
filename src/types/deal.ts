export type DealCategory =
  | 'Bakery'
  | 'Rice & Curry'
  | 'Cafe & Snacks'
  | 'Sweets'
  | 'Groceries';

export interface FoodDeal {
  id: string;
  title: string;
  shopName: string;
  description: string;
  category: DealCategory;
  originalPrice: number;
  discountPrice: number;
  quantity: number;
  pickupTime: string;
  city: string;
  latitude?: number;
  longitude?: number;
  phone: string;
  imageUrl: string;
  status: 'available' | 'sold_out';
  userId: string;
  createdAt: number;
}

export interface Reservation {
  id: string;
  dealId: string;
  dealTitle: string;
  shopName: string;
  discountPrice: number;
  pickupTime: string;
  city: string;
  imageUrl: string;
  pickupCode: string;      // e.g. "RD-4821"
  userId: string;
  status: 'reserved' | 'cancelled';
  createdAt: number;
}