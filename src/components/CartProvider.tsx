"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { trackMetaCart } from "@/lib/meta-pixel";

export type CartLine = {
  id: string;
  quantity: number;
};

type CartContextValue = {
  lines: CartLine[];
  count: number;
  ready: boolean;
  add: (id: string, quantity?: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  replace: (lines: CartLine[]) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "tch-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const linesRef = useRef<CartLine[]>([]);
  useEffect(() => {
    linesRef.current = lines;
  }, [lines]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        if (Array.isArray(parsed)) {
          setLines(
            parsed
              .filter((line) => line && typeof line.id === "string")
              .map((line) => ({ id: line.id, quantity: Math.min(20, Math.max(1, Number(line.quantity) || 1)) })),
          );
        }
      }
    } catch {
      setLines([]);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((sum, line) => sum + line.quantity, 0);
    return {
      lines,
      count,
      ready,
      add: (id, quantity = 1) => {
        const previous = linesRef.current.find((line) => line.id === id)?.quantity ?? 0;
        const next = previous
          ? Math.min(20, previous + quantity)
          : Math.min(20, Math.max(1, quantity));
        const added = next - previous;
        if (added > 0) {
          linesRef.current = previous
            ? linesRef.current.map((line) => (line.id === id ? { ...line, quantity: next } : line))
            : [...linesRef.current, { id, quantity: next }];
          void trackMetaCart("AddToCart", [{ id, quantity: added }]);
        }
        setLines((current) => {
          const existing = current.find((line) => line.id === id);
          if (!existing) return [...current, { id, quantity: Math.min(20, Math.max(1, quantity)) }];
          return current.map((line) =>
            line.id === id ? { ...line, quantity: Math.min(20, line.quantity + quantity) } : line,
          );
        });
      },
      setQuantity: (id, quantity) => {
        setLines((current) => {
          if (quantity < 1) return current.filter((line) => line.id !== id);
          return current.map((line) => (line.id === id ? { ...line, quantity: Math.min(20, quantity) } : line));
        });
      },
      remove: (id) => setLines((current) => current.filter((line) => line.id !== id)),
      replace: (next) =>
        setLines(
          next
            .filter((line) => line && typeof line.id === "string")
            .map((line) => ({ id: line.id, quantity: Math.min(20, Math.max(1, Number(line.quantity) || 1)) })),
        ),
      clear: () => setLines([]),
    };
  }, [lines, ready]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}
