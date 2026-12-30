import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
  role: 'user' | 'admin';
  children: ReactNode;
}

export function ProtectedRoute({ role, children }: ProtectedRouteProps) {
  const { isUserAuthenticated, isAdminAuthenticated } = useAuth();
  const location = useLocation();

  if (role === 'admin' && !isAdminAuthenticated) {
    return <Navigate to="/adminlogin" state={{ from: location.pathname }} replace />;
  }

  if (role === 'user' && !isUserAuthenticated) {
    return <Navigate to="/loginscreen" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}
