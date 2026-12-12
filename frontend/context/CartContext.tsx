"use client";
import {
  createContext, useContext, useEffect, useReducer, useCallback
} from "react";
import { CartItem } from "@/lib/types";
import toast from "react-hot-toast";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
}

type Action =
  | { type: "ADD"; payload: CartItem }
  | { type: "REMOVE"; payload: { product: string; size: string } }
  | { type: "UPDATE_QTY"; payload: { product: string; size: string; qty: number } }
  | { type: "CLEAR" }
  | { type: "TOGGLE_DRAWER" }
  | { type: "LOAD"; payload: CartItem[] };

function cartReducer(state: CartState, action: Action): CartState {
  switch (action.type) {
    case "LOAD":
      return { ...state, items: action.payload };

    case "ADD": {
      const key = (i: CartItem) => `${i.product}-${i.size}`;
      const exists = state.items.find(i => key(i) === key(action.payload));
      const items = exists
        ? state.items.map(i =>
            key(i) === key(action.payload)
              ? { ...i, quantity: Math.min(i.quantity + action.payload.quantity, i.stock) }
              : i
          )
        : [...state.items, action.payload];
      return { ...state, items };
    }

    case "REMOVE":
      return {
        ...state,
        items: state.items.filter(
          i => !(i.product === action.payload.product && i.size === action.payload.size)
        ),
      };

    case "UPDATE_QTY":
      return {
        ...state,
        items: state.items.map(i =>
          i.product === action.payload.product && i.size === action.payload.size
            ? { ...i, quantity: Math.max(1, Math.min(action.payload.qty, i.stock)) }
            : i
        ),
      };

    case "CLEAR":
      return { ...state, items: [] };

    case "TOGGLE_DRAWER":
      return { ...state, isOpen: !state.isOpen };

    default:
      return state;
  }
}

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, size: string) => void;
  updateQty: (productId: string, size: string, qty: number) => void;
  clearCart: () => void;
  toggleDrawer: () => void;
  totalItems: number;
  subtotal: number;
  deliveryCharge: number;
  total: number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [], isOpen: false });

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("naheed_cart");
      if (stored) dispatch({ type: "LOAD", payload: JSON.parse(stored) });
    } catch {}
  }, []);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem("naheed_cart", JSON.stringify(state.items));
  }, [state.items]);

  const addItem = useCallback((item: CartItem) => {
    dispatch({ type: "ADD", payload: item });
    toast.success(`${item.name} added to cart`);
  }, []);

  const removeItem = useCallback((product: string, size: string) => {
    dispatch({ type: "REMOVE", payload: { product, size } });
  }, []);

  const updateQty = useCallback((product: string, size: string, qty: number) => {
    dispatch({ type: "UPDATE_QTY", payload: { product, size, qty } });
  }, []);

  const clearCart   = useCallback(() => dispatch({ type: "CLEAR" }), []);
  const toggleDrawer = useCallback(() => dispatch({ type: "TOGGLE_DRAWER" }), []);

  const totalItems    = state.items.reduce((s, i) => s + i.quantity, 0);
  const subtotal      = state.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryCharge = subtotal >= 1500 ? 0 : 120;
  const total         = subtotal + deliveryCharge;

  return (
    <CartContext.Provider value={{
      items: state.items, isOpen: state.isOpen,
      addItem, removeItem, updateQty, clearCart, toggleDrawer,
      totalItems, subtotal, deliveryCharge, total,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
