import { useContext } from "react";
import { SidebarContext } from "../contexts/SidebarContextValue";
import type { SidebarContextType } from "../contexts/SidebarContextValue";

/**
 * useSidebar is a custom hook that provides access to the sidebar context
 * @returns The sidebar context values
 */
export function useSidebar() {
  const context = useContext(SidebarContext) as SidebarContextType | undefined;

  if (context === undefined) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }

  return context;
}
