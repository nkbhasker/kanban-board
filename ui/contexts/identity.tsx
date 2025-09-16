"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";

import { fetchWithAuth } from "@/lib/fetch";
import { User } from "@/types/user";

interface Identity {
  user: User;
}

interface IdentityContextType {
  user: User | null;
  isLoading: boolean;
  setIdentity: (identity: Identity | null) => void;
}

export const IdentityContext = createContext<IdentityContextType | undefined>(
  undefined,
);

export function useIdentity() {
  const context = useContext(IdentityContext);
  if (context === undefined) {
    throw new Error('useIdentity must be used within an IdentityProvider');
  }
  return context;
}

interface LoadingScreenProps {
  authCompleted: boolean;
  setIsLoading: (isLoading: boolean) => void;
}

function Spinner({ authCompleted, setIsLoading }: LoadingScreenProps) {
  useEffect(() => {
    if (authCompleted) {
      setIsLoading(false);
    }
  }, [authCompleted, setIsLoading]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-32 h-32 border-4 border-[#30363d] border-t-[#58a6ff] rounded-full animate-spin"></div>
    </div>
  );
}

export function IdentityProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPath = pathname.startsWith("/auth");
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [isLoading, setIsLoading] = useState(!isAuthPath);
  const [authCompleted, setAuthCompleted] = useState(false);

  const checkAuth = async () => {
    try {
      setIsLoading(true);
      const response = await fetchWithAuth<{ data: { user: User } }>("/api/authn/me");
      const user: User = response.data.user;

      setIdentity({ user });
    } catch {
      setIdentity(null);
    } finally {
      setAuthCompleted(true);
    }
  };

  useEffect(() => {
    !isAuthPath && checkAuth();
  }, [isAuthPath]);

  return (
    <IdentityContext.Provider
      value={{
        user: identity?.user || null,
        isLoading,
        setIdentity,
      }}
    >
      {isLoading ? (
        <Spinner
          authCompleted={authCompleted}
          setIsLoading={setIsLoading}
        />
      ) : (
        children
      )}
    </IdentityContext.Provider>
  );
}
