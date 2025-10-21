"use client";

import { useToast } from "../hooks/useToast";

export function ToastPanel() {
  const { messages, clearToasts } = useToast();

  if (messages.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4">
      {messages.map((msg, index) => (
        <div key={index} className="bg-gray-800 text-white p-2 rounded mb-2">
          {msg}
        </div>
      ))}
      <button onClick={clearToasts} className="mt-2 text-sm text-gray-400">
        Clear All
      </button>
    </div>
  );
}
