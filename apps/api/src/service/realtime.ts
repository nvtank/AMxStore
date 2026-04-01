import { supabase } from '@amstore/database';
import { useEffect, useState } from 'react';

export function useRealtimeProducts() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    // Subscribe to real-time updates
    const subscription = supabase
      .channel('products_channel')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'products',
        },
        (payload) => {
          console.log('Product changed:', payload);
          // Refresh products list
          fetchProducts();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchProducts = async () => {
    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true);
    setProducts(data || []);
  };

  return { products, refresh: fetchProducts };
}