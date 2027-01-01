import { useState, type FormEvent } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  Heart,
  LogOut,
  ShieldCheck,
  Home,
  LayoutGrid,
  Phone,
  X,
} from "lucide-react";
import logo from "@/assets/medbazzar-logo.png";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { getImageUrl } from "@/lib/utils";
import { STORE_INFO } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { CartPreviewPopover } from "@/components/storefront/CartPreviewPopover";
import toast from "react-hot-toast";

export function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, displayName, isUserAuthenticated, logoutUser } = useAuth();
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();

  const initialQuery = new URLSearchParams(location.search).get("q") || "";
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    navigate(`/filterpage${params.toString() ? `?${params.toString()}` : ""}`);
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logoutUser();
    toast.success("Signed out successfully");
    setMobileOpen(false);
    navigate("/");
  };

  const userInitial = (displayName || user?.username || "U")
    .charAt(0)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      {/* Top utility strip */}
      <div className="hidden md:block bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-8 flex items-center justify-between text-xs font-medium">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" />
              100% Genuine Medicines &amp; Healthcare Products
            </span>
            <span className="text-emerald-200">•</span>
            <span>Free delivery on orders above ₹499</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={`tel:${STORE_INFO.phone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1 hover:text-emerald-200 transition-colors"
            >
              <Phone className="h-3 w-3" />
              {STORE_INFO.phone}
            </a>
            <span className="text-emerald-200">•</span>
            <Link
              to="/filterpage"
              className="hover:text-emerald-200 transition-colors"
            >
              All Products
            </Link>
          </div>
        </div>
      </div>

      {/* Main header row */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center gap-3 sm:gap-6">
        {/* Mobile menu trigger */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden shrink-0"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Logo */}
        <Link to="/" className="shrink-0 flex items-center focus:outline-none">
          <img
            src={logo}
            alt={STORE_INFO.name}
            className="h-8 sm:h-9 w-auto max-w-[175px] sm:max-w-none object-contain"
          />
        </Link>

        {/* Desktop search bar */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-xl mx-auto"
        >
          <div className="relative flex w-full items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search medicines, health products, brands..."
              aria-label="Search products"
              className="h-10 w-full rounded-full border border-border bg-slate-50 pl-10 pr-24 text-sm text-foreground placeholder:text-muted-foreground transition-all focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-[4.5rem] text-muted-foreground hover:text-foreground p-1"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <Button
              type="submit"
              size="sm"
              className="absolute right-1.5 rounded-full h-7 px-3.5 text-xs"
            >
              Search
            </Button>
          </div>
        </form>

        {/* Right actions */}
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="relative sm:inline-flex"
            onClick={() =>
              navigate(
                isUserAuthenticated
                  ? "/userprofile?tab=wishlist"
                  : "/filterpage",
              )
            }
            aria-label={`Wishlist (${wishlistCount})`}
          >
            <Heart className="h-5 w-5" />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {wishlistCount > 9 ? "9+" : wishlistCount}
              </span>
            )}
          </Button>

          {/* Cart with popover on desktop */}
          <div className="hidden sm:block">
            <CartPreviewPopover />
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="relative sm:hidden"
            onClick={() => navigate("/productcart")}
            aria-label={`Cart (${itemCount})`}
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            )}
          </Button>

          {/* User dropdown or Sign In */}
          {isUserAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-white p-1 pr-3 text-sm font-medium text-foreground transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-ring/25"
                >
                  <Avatar className="h-7 w-7">
                    <AvatarImage
                      src={getImageUrl(user?.picture)}
                      alt={user?.username || "User"}
                    />
                    <AvatarFallback className="text-xs">
                      {userInitial}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden lg:inline max-w-[96px] truncate">
                    {displayName || "Account"}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <p className="text-sm font-semibold text-foreground truncate">
                    {user?.username || "Customer"}
                  </p>
                  {user?.mobileno && (
                    <p className="text-xs font-normal text-muted-foreground">
                      +91 {user.mobileno}
                    </p>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/userprofile")}>
                  <User className="h-4 w-4 text-muted-foreground" />
                  My Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate("/userprofile?tab=wishlist")}
                >
                  <Heart className="h-4 w-4 text-muted-foreground" />
                  Wishlist ({wishlistCount})
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/productcart")}>
                  <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                  My Cart ({itemCount})
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem destructive onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant="soft"
              size="sm"
              onClick={() => navigate("/loginscreen")}
              className="rounded-full px-3.5"
            >
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Sign In</span>
            </Button>
          )}
        </div>
      </div>

      {/* Mobile search bar */}
      <div className="md:hidden px-4 pb-3">
        <form onSubmit={handleSearch} className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search medicines, brands..."
            aria-label="Search products"
            className="h-9 w-full rounded-full border border-border bg-slate-50 pl-9 pr-16 text-sm placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="absolute right-2 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white"
          >
            Go
          </button>
        </form>
      </div>

      {/* Mobile navigation drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="p-0">
          <SheetHeader className="bg-primary text-white border-none p-5">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12 border-2 border-white/40">
                <AvatarImage
                  src={getImageUrl(user?.picture)}
                  alt={user?.username || "Guest"}
                />
                <AvatarFallback className="bg-emerald-800 text-white">
                  {userInitial}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <SheetTitle className="text-white truncate">
                  {isUserAuthenticated
                    ? user?.username || "Customer"
                    : "Welcome to MedBazzar"}
                </SheetTitle>
                <p className="text-xs text-emerald-100 truncate">
                  {isUserAuthenticated && user?.mobileno
                    ? `+91 ${user.mobileno}`
                    : "Sign in for faster checkout"}
                </p>
              </div>
            </div>
          </SheetHeader>

          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            {[
              { label: "Home", icon: Home, to: "/" },
              {
                label: "Shop All Products",
                icon: LayoutGrid,
                to: "/filterpage",
              },
              {
                label: `My Cart (${itemCount})`,
                icon: ShoppingCart,
                to: "/productcart",
              },
              {
                label: `Wishlist (${wishlistCount})`,
                icon: Heart,
                to: "/userprofile?tab=wishlist",
              },
              ...(isUserAuthenticated
                ? [{ label: "My Profile", icon: User, to: "/userprofile" }]
                : []),
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate(item.to);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-foreground hover:bg-primary-soft hover:text-primary transition-colors"
              >
                <item.icon className="h-4 w-4 text-muted-foreground" />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="border-t border-border p-4">
            {isUserAuthenticated ? (
              <Button
                variant="outline"
                className="w-full text-destructive hover:text-destructive hover:bg-destructive-soft"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            ) : (
              <Button
                className="w-full"
                onClick={() => {
                  setMobileOpen(false);
                  navigate("/loginscreen");
                }}
              >
                Sign In / Register
              </Button>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
