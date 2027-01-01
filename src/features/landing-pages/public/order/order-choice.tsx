"use client";

// The size and quantity, shared by the first screen and the order form.
import { createContext, useContext, useState, type ReactNode } from "react";

type OrderChoice = {
  size: string | null;
  quantity: number;
  setSize: (size: string) => void;
  setQuantity: (quantity: number) => void;
};

const OrderChoiceContext = createContext<OrderChoice | null>(null);

export function OrderChoiceProvider({ sizes, children }: { sizes: string[]; children: ReactNode }) {
  const [chosen, setSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const size = sizes.length === 1 ? sizes[0] : chosen && sizes.includes(chosen) ? chosen : null;

  return <OrderChoiceContext value={{ size, quantity, setSize, setQuantity }}>{children}</OrderChoiceContext>;
}

export function useOrderChoice(): OrderChoice {
  const choice = useContext(OrderChoiceContext);

  if (!choice) {
    throw new Error("OrderChoiceProvider is missing.");
  }

  return choice;
}
