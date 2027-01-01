import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderTree,
  Layers,
  Award,
  Package,
  ClipboardList,
  Image,
  HeartPulse,
  LogOut,
  ExternalLink,
  Menu,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { cn, getImageUrl } from '@/lib/utils';
import logo from '@/assets/medbazzar-logo.png';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';

const NAV_ITEMS = [
  { label: 'Overview', to: '/admindashboard', icon: LayoutDashboard, end: true },
  { label: 'Categories', to: '/admindashboard/displayallcategory', icon: FolderTree },
  { label: 'Sub-categories', to: '/admindashboard/displayallsubcategory', icon: Layers },
  { label: 'Brands', to: '/admindashboard/displayallbrands', icon: Award },
  { label: 'Products', to: '/admindashboard/displayallproducts', icon: Package },
  { label: 'Product Details', to: '/admindashboard/displayallproductdetails', icon: ClipboardList },
  { label: 'Banners', to: '/admindashboard/banners', icon: Image },
  { label: 'Concerns', to: '/admindashboard/displayallconcerns', icon: HeartPulse },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate();
  const { admin, logoutAdmin } = useAuth();
  const initial = (admin?.adminname || admin?.emailid || 'A').charAt(0).toUpperCase();

  const handleLogout = () => {
    logoutAdmin();
    toast.success('Logged out successfully');
    navigate('/adminlogin', { replace: true });
  };

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between gap-2 border-b border-border px-4">
        <img src={logo} alt="MedBazzar" className="h-7 w-auto min-w-0 max-w-[168px] object-contain" />
        <span className="rounded-md bg-primary-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
          Admin
        </span>
      </div>

      {/* Admin Card */}
      <div className="m-3 flex items-center gap-3 rounded-xl border border-border bg-slate-50/80 p-3">
        <Avatar className="h-10 w-10 border border-primary/20">
          <AvatarImage src={getImageUrl(admin?.picture)} alt={admin?.adminname || 'Admin'} />
          <AvatarFallback>{initial}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="text-sm font-bold text-foreground truncate">
            {admin?.adminname || 'Administrator'}
          </p>
          <p className="text-[11px] text-muted-foreground truncate">{admin?.emailid}</p>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-foreground',
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer actions */}
      <div className="border-t border-border p-3 space-y-1.5">
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start"
          onClick={() => navigate('/')}
        >
          <ExternalLink className="h-4 w-4" />
          View Storefront
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-destructive hover:bg-destructive-soft hover:text-destructive"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-border sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="p-0 w-72">
          <SheetHeader className="sr-only">
            <SheetTitle>Admin Navigation</SheetTitle>
          </SheetHeader>
          <SidebarContent onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-white px-4">
          <div className="flex items-center gap-2.5">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <img src={logo} alt="MedBazzar" className="h-7 w-auto max-w-[165px] object-contain" />
          </div>
          <span className="rounded-md bg-primary-soft px-2 py-0.5 text-[10px] font-bold uppercase text-primary">
            Admin
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
