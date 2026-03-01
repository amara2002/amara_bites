export interface Restaurant {
  id: string;
  owner_id: string; // Added to match your SQL
  name: string;
  description?: string; // Added to match your SQL
  image_url: string;    // Changed from 'image' to 'image_url'
  cuisine: string;
  address?: string;     // Added
  rating: number;
  review_count: number; // Changed from 'reviewCount'
  delivery_time: string; // Changed from 'deliveryTime'
  delivery_fee: number;  // Changed from 'deliveryFee'
  price_range: string;   // Changed from 'priceRange'
  is_active: boolean;    // Added
  featured: boolean;
  categories: string[];
  created_at: string;
}

export interface MenuItem {
  id: string;
  restaurant_id: string; // Changed from 'restaurantId'
  name: string;
  description: string;
  price: number;
  image_url: string;     // Changed from 'image' to 'image_url'
  category: string;
  is_available: boolean; // Added to match your SQL
  popular: boolean;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  restaurantId: string;
  restaurantName: string;
}

export interface Order {
  id: string;
  user_id: string;       // Added
  restaurant_id: string; // Added
  status: "pending" | "confirmed" | "preparing" | "out_for_delivery" | "delivered" | "cancelled";
  subtotal: number;      // Added
  delivery_fee: number;  // Added
  total: number;
  delivery_address: string; // Added
  notes?: string;        // Added
  created_at: string;    // Changed from 'createdAt' to 'created_at' and Date to string
}