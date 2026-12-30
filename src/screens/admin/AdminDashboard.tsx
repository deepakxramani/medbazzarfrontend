import { useEffect, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import {
  FolderTree,
  Layers,
  Award,
  Package,
  ClipboardList,
  HeartPulse,
  Plus,
  Image,
  ArrowRight,
} from 'lucide-react';
import { getData } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

import Categories from './Categories';
import DisplayAllCategory from './DisplayAllCategory';
import Subcategory from './Subcategory';
import DisplayAllSubCategory from './DisplayAllSubCategory';
import Brand from './Brand';
import DisplayAllBrands from './DisplayAllBrands';
import Products from './Products';
import DisplayAllProducts from './DisplayAllProducts';
import ProductDetails from './ProductDetails';
import DisplayAllProductDetails from './DisplayAllProductDetails';
import Concern from './Concern';
import DisplayAllConcerns from './DisplayAllConcern';
import Banners from './Banners';

interface Stats {
  categories: number;
  subcategories: number;
  brands: number;
  products: number;
  productDetails: number;
  concerns: number;
}

function DashboardOverview() {
  useDocumentTitle('Admin Dashboard');
  const { admin } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      getData<unknown[]>('category/display_all_category'),
      getData<unknown[]>('subcategory/display_all_subcategory'),
      getData<unknown[]>('brands/display_all_brands'),
      getData<unknown[]>('products/display_all_products'),
      getData<unknown[]>('productdetails/display_all_product_details'),
      getData<unknown[]>('concern/display_all_concerns'),
    ])
      .then(([cat, sub, br, pr, pd, cn]) => {
        if (!active) return;
        const len = (r: { ok: boolean; status: boolean; data: unknown }) =>
          r.ok && r.status && Array.isArray(r.data) ? r.data.length : 0;
        setStats({
          categories: len(cat),
          subcategories: len(sub),
          brands: len(br),
          products: len(pr),
          productDetails: len(pd),
          concerns: len(cn),
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const cards = [
    { label: 'Categories', value: stats?.categories, to: '/admindashboard/displayallcategory', icon: FolderTree, color: 'text-emerald-700 bg-emerald-50' },
    { label: 'Sub-categories', value: stats?.subcategories, to: '/admindashboard/displayallsubcategory', icon: Layers, color: 'text-teal-700 bg-teal-50' },
    { label: 'Brands', value: stats?.brands, to: '/admindashboard/displayallbrands', icon: Award, color: 'text-sky-700 bg-sky-50' },
    { label: 'Products', value: stats?.products, to: '/admindashboard/displayallproducts', icon: Package, color: 'text-indigo-700 bg-indigo-50' },
    { label: 'Product SKUs', value: stats?.productDetails, to: '/admindashboard/displayallproductdetails', icon: ClipboardList, color: 'text-amber-700 bg-amber-50' },
    { label: 'Health Concerns', value: stats?.concerns, to: '/admindashboard/displayallconcerns', icon: HeartPulse, color: 'text-rose-700 bg-rose-50' },
  ];

  const quickActions = [
    { label: 'Add Category', to: '/admindashboard/category', icon: FolderTree },
    { label: 'Add Sub-category', to: '/admindashboard/subcategory', icon: Layers },
    { label: 'Add Brand', to: '/admindashboard/brand', icon: Award },
    { label: 'Add Product', to: '/admindashboard/products', icon: Package },
    { label: 'Add Product Details', to: '/admindashboard/productdetails', icon: ClipboardList },
    { label: 'Upload Banners', to: '/admindashboard/banners', icon: Image },
    { label: 'Add Concern', to: '/admindashboard/concerns', icon: HeartPulse },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
          Welcome back{admin?.adminname ? `, ${admin.adminname}` : ''}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Here&apos;s an overview of your MedBazzar store catalog.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(({ label, value, to, icon: Icon, color }) => (
          <Link key={label} to={to} className="group">
            <Card className="p-5 flex items-center justify-between transition-all hover:shadow-[var(--shadow-card-hover)] hover:border-emerald-200">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {label}
                </p>
                {loading ? (
                  <Skeleton className="h-8 w-16 mt-2" />
                ) : (
                  <p className="text-3xl font-extrabold text-foreground mt-1">{value ?? 0}</p>
                )}
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary group-hover:underline">
                  Manage
                  <ArrowRight className="h-3 w-3" />
                </span>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <Card className="p-6">
        <h2 className="text-base font-bold text-foreground mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-2.5">
          {quickActions.map(({ label, to, icon: Icon }) => (
            <Button key={label} variant="outline" asChild>
              <Link to={to}>
                <Plus className="h-3.5 w-3.5 text-primary" />
                <Icon className="h-4 w-4 text-muted-foreground" />
                {label}
              </Link>
            </Button>
          ))}
        </div>
      </Card>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <AdminLayout>
      <Routes>
        <Route index element={<DashboardOverview />} />
        <Route path="category" element={<Categories />} />
        <Route path="displayallcategory" element={<DisplayAllCategory />} />
        <Route path="subcategory" element={<Subcategory />} />
        <Route path="displayallsubcategory" element={<DisplayAllSubCategory />} />
        <Route path="brand" element={<Brand />} />
        <Route path="displayallbrands" element={<DisplayAllBrands />} />
        <Route path="products" element={<Products />} />
        <Route path="displayallproducts" element={<DisplayAllProducts />} />
        <Route path="productdetails" element={<ProductDetails />} />
        <Route path="displayallproductdetails" element={<DisplayAllProductDetails />} />
        <Route path="banners" element={<Banners />} />
        <Route path="concerns" element={<Concern />} />
        <Route path="displayallconcerns" element={<DisplayAllConcerns />} />
      </Routes>
    </AdminLayout>
  );
}
