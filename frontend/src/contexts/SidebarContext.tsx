import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

/**
 * SidebarContextType defines the shape of the context for managing sidebar state
 * isOpen: boolean indicating if the sidebar is open
 * setIsOpen: function to set the open state
 * toggleSidebar: function to toggle the open state
 */
interface SidebarContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

// Create the SidebarContext with default undefined value
const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

/**
 * SidebarProvider component provides the sidebar state and actions to its children
 *
 * @param children - The children to render within the provider
 * @returns The SidebarProvider component
 */
export function SidebarProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(true);

  const toggleSidebar = () => setIsOpen((prev) => !prev);

  return (
    <SidebarContext.Provider value={{ isOpen, setIsOpen, toggleSidebar }}>
      {children}
    </SidebarContext.Provider>
  );
}

/**
 * useSidebar is a custom hook that provides access to the sidebar context
 * @returns The sidebar context values
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useSidebar() {
  const context = useContext(SidebarContext);
  if (context === undefined) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}
