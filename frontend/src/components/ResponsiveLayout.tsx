import type { ReactNode } from "react";
import { useSidebar } from "@/hooks/useSidebar";

interface ResponsiveLayoutProps {
  children: ReactNode;
  className?: string;
}

/**
 * ResponsiveLayout component that automatically adjusts margins based on sidebar state and screen size
 * This encapsulates all the sidebar-responsive logic in one reusable component
 * @param children - The content to be wrapped by the responsive layout
 * @param className - Optional additional CSS classes for styling
 * @returns A div that adjusts its left margin based on whether the sidebar is open and the screen size
 */
export default function ResponsiveLayout({ children, className = "" }: ResponsiveLayoutProps) {
export default function ResponsiveLayout({ children, className = "" }: ResponsiveLayoutProps) {
  const { isOpen } = useSidebar();


  // Mobile-first responsive design:
  const getMarginClasses = () => {
    if (isOpen) {
      return "ml-0 xl:ml-56";
    }
    // Sidebar closed, more margin
    return "ml-0 xl:ml-8";
  };


  return (
    <main className={`transition-all duration-300 ${getMarginClasses()} ${className}`} role="main">
      {children}
    </main>
  );
}

