import React, { createContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { getOrCreateUserId, resetUserId } from "../utils/user";

export interface UserContextType {
  userId: string;
  resetUser: () => void;
  displayName?: string;
  setDisplayName?: (n?: string) => void;
}

export const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children?: ReactNode }) {
  const [userId, setUserId] = useState<string>(() => getOrCreateUserId());
  const [displayName, setDisplayName] = useState<string | undefined>(undefined);

  const resetUser = () => {
    const newId = resetUserId();
    setUserId(newId);
    setDisplayName(undefined);
  };

  const value = useMemo(
    () => ({ userId, resetUser, displayName, setDisplayName }),
    [userId, displayName],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = React.useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within a UserProvider");
  return ctx;
}
