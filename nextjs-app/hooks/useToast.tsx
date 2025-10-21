"use client";

import { createContext, useContext, useState } from "react";

export interface ToastContextType {
  messages: string[];
  addToast: (msg: string) => void;
  clearToasts: () => void;
}

export const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<string[]>([]);

  const addToast = (msg: string) => {
    setMessages((prev) => [...prev, msg]);
  };

  const clearToasts = () => setMessages([]);

  const value = { messages, addToast, clearToasts };

  return (
    <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }

  return context;
}
