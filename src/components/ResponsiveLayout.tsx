import type { ReactNode } from 'react';
import { useSidebar } from '@/contexts/SidebarContext';

interface ResponsiveLayoutProps {
  children: ReactNode;
  className?: string;
}

/**
 * ResponsiveLayout component that automatically adjusts margins based on sidebar state
 * This encapsulates all the sidebar-responsive logic in one reusable component
 */
export default function ResponsiveLayout({ children, className = '' }: ResponsiveLayoutProps) {
  const { isOpen } = useSidebar();
  
  // Calculate margin based on sidebar state with smooth transition (reduced margins)
  const marginLeft = isOpen ? 'ml-56' : 'ml-4';
  
  return (
    <div className={`transition-all duration-300 ${marginLeft} ${className}`}>
      {children}
    </div>
  );
}