
import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type CartItem = {
  id: string;
  name: string;
  merchantName: string;
  address: string;
  price: number;
  originalPrice: number;
  quantity: number;
  availableBags: number;
  distance: string;
  latitude: number;
  longitude: number;
  fulfilment: 'pickup' | 'delivery';
  courierFee: number;
};

type AddToCartInput = Omit<CartItem, 'quantity'> & {
  quantity: number;
};

type CartContextType = {
  items: CartItem[];
  addToCart: (item: AddToCartInput) => void;
  updateQuantity: (id: string, quantity: number) => void;
  updateFulfilment: (
    id: string,
    fulfilment: 'pickup' | 'delivery'
  ) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  originalTotal: number;
  courierTotal: number;
  total: number;
  totalSavings: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  function addToCart(item: AddToCartInput) {
    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (existing) => existing.id === item.id
      );

      if (existingItem) {
        return currentItems.map((existing) =>
          existing.id === item.id
            ? {
                ...existing,
                quantity: Math.min(
                  existing.availableBags,
                  existing.quantity + item.quantity
                ),
                fulfilment: item.fulfilment,
              }
            : existing
        );
      }

      return [...currentItems, item];
    });
  }

  function updateQuantity(id: string, quantity: number) {
    setItems((currentItems) =>
      currentItems
        .map((item) => ({
          ...item,
          quantity: Math.max(
            0,
            Math.min(item.availableBags, quantity)
          ),
        }))
        .filter((item) => item.quantity > 0)
    );
  }

  function updateFulfilment(
    id: string,
    fulfilment: 'pickup' | 'delivery'
  ) {
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === id ? { ...item, fulfilment } : item
      )
    );
  }

  function removeItem(id: string) {
    setItems((currentItems) =>
      currentItems.filter((item) => item.id !== id)
    );
  }

  function clearCart() {
    setItems([]);
  }

  const totals = useMemo(() => {
    const itemCount = items.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const originalTotal = items.reduce(
      (sum, item) => sum + item.originalPrice * item.quantity,
      0
    );

    const courierTotal = items.reduce(
      (sum, item) =>
        sum +
        (item.fulfilment === 'delivery'
          ? item.courierFee
          : 0),
      0
    );

    return {
      itemCount,
      subtotal,
      originalTotal,
      courierTotal,
      total: subtotal + courierTotal,
      totalSavings: originalTotal - subtotal,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        updateFulfilment,
        removeItem,
        clearCart,
        ...totals,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }

  return context;
}
