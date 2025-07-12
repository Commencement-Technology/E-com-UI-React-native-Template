// contexts/FavoritesContext.tsx
import React, { createContext, useContext, useReducer, ReactNode } from 'react';

// Types
export interface FavoriteItem {
  id: string | number;
  title: string;
  price: number;
  originalPrice: number;
  discount: number;
  image: any;
  description: string;
  rating: number;
  category: string;
  variant: string[];
}

interface FavoritesState {
  items: FavoriteItem[];
  totalItems: number;
}

type FavoritesAction =
  | { type: 'ADD_TO_FAVORITES'; payload: { item: any } }
  | { type: 'REMOVE_FROM_FAVORITES'; payload: { id: string | number } }
  | { type: 'CLEAR_FAVORITES' };

interface FavoritesContextType {
  state: FavoritesState;
  addToFavorites: (item: any) => void;
  removeFromFavorites: (id: string | number) => void;
  clearFavorites: () => void;
  isFavorite: (id: string | number) => boolean;
}

// Initial state
const initialState: FavoritesState = {
  items: [],
  totalItems: 0,
};

// Reducer
const favoritesReducer = (state: FavoritesState, action: FavoritesAction): FavoritesState => {
  switch (action.type) {
    case 'ADD_TO_FAVORITES': {
      const { item } = action.payload;
      const existingItemIndex = state.items.findIndex(
        (favoriteItem) => favoriteItem.id === item.id
      );

      // If item already exists, don't add it again
      if (existingItemIndex >= 0) {
        return state;
      }

      // Add new item to favorites
      const newFavoriteItem: FavoriteItem = {
        ...item,
      };
      const updatedItems = [...state.items, newFavoriteItem];

      return {
        items: updatedItems,
        totalItems: updatedItems.length,
      };
    }

    case 'REMOVE_FROM_FAVORITES': {
      const updatedItems = state.items.filter(item => item.id !== action.payload.id);
      
      return {
        items: updatedItems,
        totalItems: updatedItems.length,
      };
    }

    case 'CLEAR_FAVORITES':
      return initialState;

    default:
      return state;
  }
};

// Context
const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

// Provider component
export const FavoritesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(favoritesReducer, initialState);

  const addToFavorites = (item: any) => {
    dispatch({ type: 'ADD_TO_FAVORITES', payload: { item } });
  };

  const removeFromFavorites = (id: string | number) => {
    dispatch({ type: 'REMOVE_FROM_FAVORITES', payload: { id } });
  };

  const clearFavorites = () => {
    dispatch({ type: 'CLEAR_FAVORITES' });
  };

  const isFavorite = (id: string | number): boolean => {
    return state.items.some(item => item.id === id);
  };

  const value: FavoritesContextType = {
    state,
    addToFavorites,
    removeFromFavorites,
    clearFavorites,
    isFavorite,
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
};

// Custom hook
export const useFavorites = (): FavoritesContextType => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};