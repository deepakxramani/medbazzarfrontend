import type { ReactNode } from 'react';
import { Header } from './Header';
import { CategoryNav } from './CategoryNav';
import { Footer } from './Footer';

interface StorefrontLayoutProps {
  children: ReactNode;
  showCategoryNav?: boolean;
  showFooter?: boolean;
}

export function StorefrontLayout({
  children,
  showCategoryNav = true,
  showFooter = true,
}: StorefrontLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      {showCategoryNav && <CategoryNav />}
      <main className="flex-1">{children}</main>
      {showFooter && <Footer />}
    </div>
  );
}
