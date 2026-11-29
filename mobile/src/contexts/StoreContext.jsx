import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { getProductById } from '../data/agriStoreProducts';

const CART_STORAGE_KEY = 'fasal_agristore_cart';
const WISHLIST_STORAGE_KEY = 'fasal_agristore_wishlist';
const RECENTLY_VIEWED_KEY = 'fasal_agristore_recent';
const ORDERS_STORAGE_KEY = 'fasal_agristore_orders';

const StoreContext = createContext(null);

export const StoreProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [placedOrders, setPlacedOrders] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null); 
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStoreData = async () => {
      try {
        const [savedCart, savedWishlist, savedRecent, savedOrders] = await Promise.allSettled([
          SecureStore.getItemAsync(CART_STORAGE_KEY),
          SecureStore.getItemAsync(WISHLIST_STORAGE_KEY),
          SecureStore.getItemAsync(RECENTLY_VIEWED_KEY),
          SecureStore.getItemAsync(ORDERS_STORAGE_KEY),
        ]);

        if (savedCart.status === 'fulfilled' && savedCart.value) {
          try {
            setCart(JSON.parse(savedCart.value));
          } catch (e) {
            console.warn('Failed to parse cart storage', e);
          }
        }

        if (savedWishlist.status === 'fulfilled' && savedWishlist.value) {
          try {
            setWishlist(JSON.parse(savedWishlist.value));
          } catch (e) {
            console.warn('Failed to parse wishlist storage', e);
          }
        }

        if (savedRecent.status === 'fulfilled' && savedRecent.value) {
          try {
            setRecentlyViewed(JSON.parse(savedRecent.value));
          } catch (e) {
            console.warn('Failed to parse recently viewed storage', e);
          }
        }

        if (savedOrders.status === 'fulfilled' && savedOrders.value) {
          try {
            setPlacedOrders(JSON.parse(savedOrders.value));
          } catch (e) {
            console.warn('Failed to parse orders storage', e);
          }
        }
      } catch (err) {
        console.warn('Error loading store data from SecureStore:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadStoreData();
  }, []);

  const persistCart = async (newCart) => {
    try {
      await SecureStore.setItemAsync(CART_STORAGE_KEY, JSON.stringify(newCart));
    } catch (e) {
      console.warn('Could not persist cart:', e);
    }
  };

  const persistWishlist = async (newWishlist) => {
    try {
      await SecureStore.setItemAsync(WISHLIST_STORAGE_KEY, JSON.stringify(newWishlist));
    } catch (e) {
      console.warn('Could not persist wishlist:', e);
    }
  };

  const persistRecentlyViewed = async (newRecent) => {
    try {
      await SecureStore.setItemAsync(RECENTLY_VIEWED_KEY, JSON.stringify(newRecent));
    } catch (e) {
      console.warn('Could not persist recent items:', e);
    }
  };

  const persistOrders = async (newOrders) => {
    try {
      await SecureStore.setItemAsync(ORDERS_STORAGE_KEY, JSON.stringify(newOrders));
    } catch (e) {
      console.warn('Could not persist orders:', e);
    }
  };

  const addToCart = (product, selectedVariant = null, quantity = 1) => {
    if (!product) return;
    const variant = selectedVariant || (product.variants && product.variants[0]) || {
      id: 'default',
      name: 'Standard',
      price: product.price,
      originalPrice: product.originalPrice,
    };

    const cartItemId = `${product.id}_${variant.id}`;

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.cartItemId === cartItemId);
      let updatedCart;

      if (existingIndex > -1) {
        updatedCart = [...prevCart];
        updatedCart[existingIndex] = {
          ...updatedCart[existingIndex],
          quantity: updatedCart[existingIndex].quantity + quantity,
        };
      } else {
        const newItem = {
          cartItemId,
          productId: product.id,
          product: {
            id: product.id,
            name: product.name,
            brand: product.brand,
            category: product.category,
            images: product.images,
            price: product.price,
            originalPrice: product.originalPrice,
          },
          variant: {
            id: variant.id,
            name: variant.name,
            price: variant.price,
            originalPrice: variant.originalPrice,
          },
          price: variant.price,
          originalPrice: variant.originalPrice,
          quantity,
          addedAt: new Date().toISOString(),
        };
        updatedCart = [newItem, ...prevCart];
      }

      persistCart(updatedCart);
      return updatedCart;
    });
  };

  const updateQuantity = (cartItemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }

    setCart((prevCart) => {
      const updatedCart = prevCart.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity: newQuantity } : item
      );
      persistCart(updatedCart);
      return updatedCart;
    });
  };

  const removeFromCart = (cartItemId) => {
    setCart((prevCart) => {
      const updatedCart = prevCart.filter((item) => item.cartItemId !== cartItemId);
      persistCart(updatedCart);
      return updatedCart;
    });
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
    persistCart([]);
  };

  const isInCart = (productId, variantId = null) => {
    if (!variantId) {
      return cart.some((item) => item.productId === productId);
    }
    return cart.some((item) => item.cartItemId === `${productId}_${variantId}`);
  };

  const getItemCartQuantity = (productId, variantId = null) => {
    if (!variantId) {
      const item = cart.find((i) => i.productId === productId);
      return item ? item.quantity : 0;
    }
    const item = cart.find((i) => i.cartItemId === `${productId}_${variantId}`);
    return item ? item.quantity : 0;
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const cartSubtotal = cart.reduce((total, item) => {
    const itemPrice = item.variant?.price || item.price || 0;
    return total + itemPrice * item.quantity;
  }, 0);

  const deliveryFee = cartSubtotal >= 999 || cartSubtotal === 0 ? 0 : 75;

  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === 'percent') {
      discountAmount = Math.round((cartSubtotal * appliedCoupon.value) / 100);
    } else if (appliedCoupon.discountType === 'flat') {
      discountAmount = Math.min(appliedCoupon.value, cartSubtotal);
    }
  }

  const cartTotal = Math.max(0, cartSubtotal - discountAmount + deliveryFee);

  const applyCoupon = (code) => {
    const cleanCode = (code || '').trim().toUpperCase();
    if (cleanCode === 'KISAN10') {
      const coupon = { code: 'KISAN10', discountType: 'percent', value: 10, label: '10% Kisan Discount' };
      setAppliedCoupon(coupon);
      return { success: true, message: 'Coupon KISAN10 applied! 10% discount added.' };
    }
    if (cleanCode === 'HARVEST') {
      const coupon = { code: 'HARVEST', discountType: 'flat', value: 150, label: '₹150 Harvest Savings' };
      setAppliedCoupon(coupon);
      return { success: true, message: 'Coupon HARVEST applied! Flat ₹150 discount added.' };
    }
    return { success: false, message: 'Invalid coupon code. Try KISAN10 or HARVEST' };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const toggleWishlist = (product) => {
    if (!product) return;
    const productId = typeof product === 'string' ? product : product.id;

    setWishlist((prevWishlist) => {
      let updatedWishlist;
      if (prevWishlist.includes(productId)) {
        updatedWishlist = prevWishlist.filter((id) => id !== productId);
      } else {
        updatedWishlist = [productId, ...prevWishlist];
      }
      persistWishlist(updatedWishlist);
      return updatedWishlist;
    });
  };

  const isInWishlist = (productId) => {
    return wishlist.includes(productId);
  };

  const removeFromWishlist = (productId) => {
    setWishlist((prevWishlist) => {
      const updatedWishlist = prevWishlist.filter((id) => id !== productId);
      persistWishlist(updatedWishlist);
      return updatedWishlist;
    });
  };

  const moveToCart = (product, selectedVariant = null) => {
    if (!product) return;
    addToCart(product, selectedVariant, 1);
    removeFromWishlist(product.id);
  };

  const wishlistCount = wishlist.length;

  const wishlistProducts = wishlist
    .map((id) => getProductById(id))
    .filter(Boolean);

  const addRecentlyViewed = useCallback((productId) => {
    if (!productId) return;
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      const updated = [productId, ...filtered].slice(0, 10);
      persistRecentlyViewed(updated);
      return updated;
    });
  }, []);

  const recentlyViewedProducts = recentlyViewed
    .map((id) => getProductById(id))
    .filter(Boolean);

  const placeDemoOrder = (orderDetails) => {
    const demoOrderId = `FR-AGRI-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder = {
      orderId: demoOrderId,
      createdAt: new Date().toISOString(),
      items: [...cart],
      summary: {
        itemCount: cartCount,
        subtotal: cartSubtotal,
        deliveryFee,
        discount: discountAmount,
        total: cartTotal,
        appliedCoupon: appliedCoupon?.code || null,
      },
      customer: orderDetails.customer,
      address: orderDetails.address,
      paymentMethod: orderDetails.paymentMethod || 'Cash on Delivery (COD)',
      status: 'Confirmed (Demo)',
      estimatedDelivery: '2 - 4 Days via Kisan Express',
      isDemo: true,
    };

    const updatedOrders = [newOrder, ...placedOrders];
    setPlacedOrders(updatedOrders);
    persistOrders(updatedOrders);

    clearCart();

    return newOrder;
  };

  return (
    <StoreContext.Provider
      value={{
        
        cart,
        cartCount,
        cartSubtotal,
        deliveryFee,
        discountAmount,
        cartTotal,
        appliedCoupon,
        wishlist,
        wishlistCount,
        wishlistProducts,
        recentlyViewed,
        recentlyViewedProducts,
        placedOrders,
        isLoading,

        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        isInCart,
        getItemCartQuantity,
        applyCoupon,
        removeCoupon,

        toggleWishlist,
        isInWishlist,
        removeFromWishlist,
        moveToCart,

        addRecentlyViewed,

        placeDemoOrder,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};

export default StoreContext;
