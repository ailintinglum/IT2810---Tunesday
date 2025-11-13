import type { ReactNode } from "react";
import { useSidebar } from "@/contexts/SidebarContext";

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
  const { isOpen } = useSidebar();

  // Mobile-first responsive design:
  // - Mobile (< 768px): No margin, no sidebar (bottom nav instead)
  // - Tablet (768px - 1024px): Smaller margin when sidebar open
  // - Desktop (> 1024px): Reduced margin for better space usage
  const getMarginClasses = () => {
    if (isOpen) {
      return "ml-0 md:ml-48 lg:ml-56";
    }
    // Sidebar closed: minimal margin
    return "ml-0 md:ml-6 lg:ml-0";
  };

  return (
    <main className={`transition-all duration-300 ${getMarginClasses()} ${className}`} role="main">
      {children}
    </main>
  );
}
