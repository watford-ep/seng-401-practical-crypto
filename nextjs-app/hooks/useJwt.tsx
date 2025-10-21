"use client";

import { createContext, useContext, useState } from "react";

export interface JwtContextType {
  accessToken: string;
  setAccessToken: (token: string) => void;
}

export const JwtContext = createContext<JwtContextType | undefined>(undefined);

export function JwtProvider({ children }: { children: React.ReactNode }) {
  const [accessToken, setAccessToken] = useState<string>("");

  const value = { accessToken, setAccessToken };

  return (
    <JwtContext.Provider value={value}>{children}</JwtContext.Provider>
  );
}

export function useJwt() {
  const context = useContext(JwtContext);
  if (!context) {
    throw new Error("useJwt must be used within a JwtProvider");
  }

  return context;
}
