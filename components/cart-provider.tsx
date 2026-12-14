"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  id: string;
  game: string;
  slug: string;
  name: string;
  price: number;
  player?: string;
  uid: string;
  idLabel?: string;
  qty: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  add: (item: Omit<CartItem, "qty"> & { qty?: number }) => void;
  setQty: (id: string, uid: string, qty: number, player?: string) => void;
  remove: (id: string, uid: string, player?: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "infinity-topup-cart";

function sameLine(row: CartItem, id: string, uid: string, player?: string) {
  if (row.id !== id) return false;
  if (uid || row.uid) return row.uid === uid;
  return (row.player ?? "") === (player ?? "");
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      /* keep an empty cart if storage is unreadable */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const value = useMemo<CartContextValue>(() => {
    return {
      items,
      count: items.reduce((sum, item) => sum + item.qty, 0),
      total: items.reduce((sum, item) => sum + item.price * item.qty, 0),
      add: (item) => {
        const qty = item.qty && item.qty > 0 ? item.qty : 1;
        setItems((prev) => {
          const found = prev.find((row) => sameLine(row, item.id, item.uid, item.player));
          if (!found) return [...prev, { ...item, qty }];
          return prev.map((row) =>
            sameLine(row, item.id, item.uid, item.player)
              ? { ...row, qty: row.qty + qty, player: item.player || row.player, idLabel: item.idLabel || row.idLabel }
              : row,
          );
        });
      },
      setQty: (id, uid, qty, player) => {
        setItems((prev) =>
          qty < 1
            ? prev.filter((row) => !sameLine(row, id, uid, player))
            : prev.map((row) => (sameLine(row, id, uid, player) ? { ...row, qty } : row)),
        );
      },
      remove: (id, uid, player) => {
        setItems((prev) => prev.filter((row) => !sameLine(row, id, uid, player)));
      },
      clear: () => setItems([]),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}
