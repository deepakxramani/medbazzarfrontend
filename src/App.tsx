import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { ScrollToTop } from './components/common/ScrollToTop';

const Home = lazy(() => import('./screens/userinterface/Home'));
const FilterPage = lazy(() => import('./screens/userinterface/FilterPage'));
const ProductDetailsUI = lazy(() => import('./screens/userinterface/ProductDetailsUI'));
const ProductCart = lazy(() => import('./screens/userinterface/ProductCart'));
const LoginScreen = lazy(() => import('./screens/userinterface/LoginScreen'));
const UserProfile = lazy(() => import('./screens/userinterface/UserProfile'));
const NotFound = lazy(() => import('./screens/userinterface/NotFound'));
const AdminLogin = lazy(() => import('./screens/admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./screens/admin/AdminDashboard'));

function PageFallback() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-3">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-sm font-medium text-muted-foreground">Loading...</p>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/filterpage" element={<FilterPage />} />
          <Route path="/productdetailsui" element={<ProductDetailsUI />} />
          <Route path="/productcart" element={<ProductCart />} />
          <Route path="/loginscreen" element={<LoginScreen />} />
          <Route
            path="/userprofile"
            element={
              <ProtectedRoute role="user">
                <UserProfile />
              </ProtectedRoute>
            }
          />
          <Route path="/adminlogin" element={<AdminLogin />} />
          <Route
            path="/admindashboard/*"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Router>
  );
}
