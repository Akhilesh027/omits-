import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminAuthProvider } from './admin/context/AdminAuthContext';
import { ProtectedAdminRoute } from './admin/components/ProtectedAdminRoute';
import { AdminLayout } from './admin/layouts/AdminLayout';
import { Login } from './admin/pages/auth/Login';
import { Dashboard } from './admin/pages/dashboard/Dashboard';
import { StoreList } from './admin/pages/stores/StoreList';
import { StoreReview } from './admin/pages/stores/StoreReview';
import { UserList } from './admin/pages/users/UserList';
import { UserDetail } from './admin/pages/users/UserDetail';
import { SellerList } from './admin/pages/sellers/SellerList';
import { ListingList } from './admin/pages/listings/ListingList';
import { ProductList } from './admin/pages/products/ProductList';
import { CategoryList } from './admin/pages/categories/CategoryList';
import { PaymentList } from './admin/pages/payments/PaymentList';
import { AdList } from './admin/pages/advertisements/AdList';
import { AuditLogs } from './admin/pages/audit/AuditLogs';
import { SettingsPage } from './admin/pages/settings/SettingsPage';
import { Unauthorized } from './admin/pages/unauthorized/Unauthorized';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AdminAuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/admin/login" element={<Login />} />

          {/* Protected Admin Routes */}
          <Route element={<ProtectedAdminRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              
              {/* Stores approval workflow */}
              <Route path="stores" element={<StoreList />} />
              <Route path="stores/:id" element={<StoreReview />} />

              {/* Users & Sellers */}
              <Route path="users" element={<UserList />} />
              <Route path="users/:id" element={<UserDetail />} />
              <Route path="sellers" element={<SellerList />} />
              
              {/* Listings, Products, Categories */}
              <Route path="listings" element={<ListingList />} />
              <Route path="products" element={<ProductList />} />
              <Route path="categories" element={<CategoryList />} />
              
              {/* Revenue & Settings */}
              <Route path="payments" element={<PaymentList />} />
              <Route path="advertisements" element={<AdList />} />
              <Route path="audit" element={<AuditLogs />} />
              <Route path="settings" element={<SettingsPage />} />

              {/* Unauthorized warning page */}
              <Route path="unauthorized" element={<Unauthorized />} />
            </Route>
          </Route>

          {/* Fallback Redirects */}
          <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AdminAuthProvider>
    </QueryClientProvider>
  );
};

export default App;
