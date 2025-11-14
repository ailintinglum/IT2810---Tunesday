import { useState } from "react";
import type { ReactNode } from "react";
import { SidebarContext } from "./SidebarContextValue";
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
