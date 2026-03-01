import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  menuItem: any;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  addItem: (menuItem: any) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  total: number;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      total: 0,
      
      addItem: (menuItem) => {
        const currentItems = get().items;
        const existingItem = currentItems.find(i => i.menuItem.id === menuItem.id);

        let newItems;
        if (existingItem) {
          newItems = currentItems.map(i =>
            i.menuItem.id === menuItem.id ? { ...i, quantity: i.quantity + 1 } : i
          );
        } else {
          newItems = [...currentItems, { menuItem, quantity: 1 }];
        }

        const newTotal = newItems.reduce((sum, i) => sum + (i.menuItem.price * i.quantity), 0);
        set({ items: newItems, total: newTotal });
      },

      removeItem: (id) => {
        const filteredItems = get().items.filter(i => i.menuItem.id !== id);
        const newTotal = filteredItems.reduce((sum, i) => sum + (i.menuItem.price * i.quantity), 0);
        set({ items: filteredItems, total: newTotal });
      },

      clearCart: () => set({ items: [], total: 0 }),
    }),
    { 
      name: 'food-delivery-cart', // Unique name for local storage
    }
  )
);