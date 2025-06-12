// contexts/CartContext.tsx
import React, { createContext, useContext, useReducer, ReactNode } from 'react';

// Types
export interface CartItem {
  id: string | number;
  title: string;
  price: number;
  originalPrice: number;
  discount: number;
  image: any;
  description: string;
  rating: number;
  variant: string[];
  selectedVariant: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  totalDiscount: number;
}

type CartAction =
  | { type: 'ADD_TO_CART'; payload: { item: any; selectedVariant: string } }
  | { type: 'REMOVE_FROM_CART'; payload: { id: string | number } }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string | number; quantity: number } }
  | { type: 'CLEAR_CART' };

interface CartContextType {
  state: CartState;
  addToCart: (item: any, selectedVariant: string) => void;
  removeFromCart: (id: string | number) => void;
  updateQuantity: (id: string | number, quantity: number) => void;
  clearCart: () => void;
  isInCart: (id: string | number) => boolean;
  getCartItemQuantity: (id: string | number) => number;
}

// Initial state
const initialState: CartState = {
  items: [],
  totalItems: 0,
  subtotal: 0,
  totalDiscount: 0,
};

// Reducer
const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const { item, selectedVariant } = action.payload;
      const existingItemIndex = state.items.findIndex(
        (cartItem) => cartItem.id === item.id && cartItem.selectedVariant === selectedVariant
      );

      let updatedItems: CartItem[];

      if (existingItemIndex >= 0) {
        // Item already exists, increase quantity
        updatedItems = state.items.map((cartItem, index) =>
          index === existingItemIndex
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      } else {
        // New item, add to cart
        const newCartItem: CartItem = {
          ...item,
          selectedVariant,
          quantity: 1,
        };
        updatedItems = [...state.items, newCartItem];
      }

      // Calculate totals
      const totalItems = updatedItems.reduce((total, item) => total + item.quantity, 0);
      const subtotal = updatedItems.reduce((total, item) => total + (item.price * item.quantity), 0);
      const totalDiscount = updatedItems.reduce(
        (total, item) => total + (item.originalPrice * item.discount * item.quantity),
        0
      );

      return {
        items: updatedItems,
        totalItems,
        subtotal,
        totalDiscount,
      };
    }

    case 'REMOVE_FROM_CART': {
      const updatedItems = state.items.filter(item => item.id !== action.payload.id);
      
      const totalItems = updatedItems.reduce((total, item) => total + item.quantity, 0);
      const subtotal = updatedItems.reduce((total, item) => total + (item.price * item.quantity), 0);
      const totalDiscount = updatedItems.reduce(
        (total, item) => total + (item.originalPrice * item.discount * item.quantity),
        0
      );

      return {
        items: updatedItems,
        totalItems,
        subtotal,
        totalDiscount,
      };
    }

    case 'UPDATE_QUANTITY': {
      const { id, quantity } = action.payload;
      
      if (quantity <= 0) {
        // Remove item if quantity is 0 or less
        return cartReducer(state, { type: 'REMOVE_FROM_CART', payload: { id } });
      }

      const updatedItems = state.items.map(item =>
        item.id === id ? { ...item, quantity } : item
      );

      const totalItems = updatedItems.reduce((total, item) => total + item.quantity, 0);
      const subtotal = updatedItems.reduce((total, item) => total + (item.price * item.quantity), 0);
      const totalDiscount = updatedItems.reduce(
        (total, item) => total + (item.originalPrice * item.discount * item.quantity),
        0
      );

      return {
        items: updatedItems,
        totalItems,
        subtotal,
        totalDiscount,
      };
    }

    case 'CLEAR_CART':
      return initialState;

    default:
      return state;
  }
};

// Context
const CartContext = createContext<CartContextType | undefined>(undefined);

// Provider component
export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const addToCart = (item: any, selectedVariant: string) => {
    dispatch({ type: 'ADD_TO_CART', payload: { item, selectedVariant } });
  };

  const removeFromCart = (id: string | number) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: { id } });
  };

  const updateQuantity = (id: string | number, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const isInCart = (id: string | number): boolean => {
    return state.items.some(item => item.id === id);
  };

  const getCartItemQuantity = (id: string | number): number => {
    const item = state.items.find(item => item.id === id);
    return item ? item.quantity : 0;
  };

  const value: CartContextType = {
    state,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    isInCart,
    getCartItemQuantity,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

// Custom hook
export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};