import type { ReactNode } from 'react';
import { useSidebar } from '@/contexts/SidebarContext';

interface ResponsiveLayoutProps {
  children: ReactNode;
  className?: string;
}

/**
 * ResponsiveLayout component that automatically adjusts margins based on sidebar state and screen size
 * This encapsulates all the sidebar-responsive logic in one reusable component
 */
export default function ResponsiveLayout({ children, className = '' }: ResponsiveLayoutProps) {
  const { isOpen } = useSidebar();
  
  // Mobile-first responsive design:
  // - Mobile (< 768px): No margin, no sidebar (bottom nav instead)
  // - Tablet (768px - 1024px): Smaller margin when sidebar open
  // - Desktop (> 1024px): Reduced margin for better space usage
  const getMarginClasses = () => {
    if (isOpen) {
      return 'ml-0 md:ml-48 lg:ml-56';
    }
    // Sidebar closed: minimal margin
    return 'ml-0 md:ml-6 lg:ml-0';
  };
  
  return (
    <div className={`transition-all duration-300 ${getMarginClasses()} ${className}`}>
      {children}
    </div>
  );
}