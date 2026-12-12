import { useState, useEffect } from 'react';
import { userApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

export function useWishlist() {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState<string[]>([]);

  useEffect(() => {
    if (user) setWishlist(user.wishlist || []);
  }, [user]);

  const toggle = async (productId: string) => {
    if (!user) { toast.error('Please sign in to save items'); return; }
    const isWished = wishlist.includes(productId);
    setWishlist(prev =>
      isWished ? prev.filter(id => id !== productId) : [...prev, productId]
    );
    try {
      await userApi.toggleWishlist(productId);
      toast.success(isWished ? 'Removed from wishlist' : 'Added to wishlist');
    } catch {
      setWishlist(prev =>
        isWished ? [...prev, productId] : prev.filter(id => id !== productId)
      );
    }
  };

  const isWished = (productId: string) => wishlist.includes(productId);

  return { wishlist, toggle, isWished };
}
