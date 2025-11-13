import { createContext } from "react";

export interface SidebarContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

// Separate file which only exports the Context value.
// This keeps provider files focused on components so Fast Refresh works correctly.
export const SidebarContext = createContext<SidebarContextType | undefined>(undefined);
