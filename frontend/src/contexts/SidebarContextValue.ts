import { createContext } from "react";

/**
 * SidebarContextType defines the shape of the context value for the sidebar.
 * - isOpen: boolean indicating if the sidebar is open
 * - setIsOpen: function to set the open state of the sidebar
 * - toggleSidebar: function to toggle the sidebar open/closed state
 */
export interface SidebarContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

export const SidebarContext = createContext<SidebarContextType | undefined>(undefined);
