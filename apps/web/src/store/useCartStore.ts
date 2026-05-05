import { create } from 'zustand';
import api from '../api/axios';

interface CartState {
  itemCount: number;
  fetchCartCount: () => Promise<void>;
  incrementCount: () => void;
  resetCount: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  itemCount: 0,
  fetchCartCount: async () => {
    try {
      const res = await api.get('/cart');
      const count = res.data?.items?.length || 0;
      set({ itemCount: count });
    } catch {
      set({ itemCount: 0 });
    }
  },
  incrementCount: () => set((state) => ({ itemCount: state.itemCount + 1 })),
  resetCount: () => set({ itemCount: 0 }),
}));
