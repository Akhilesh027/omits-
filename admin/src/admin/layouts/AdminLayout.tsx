import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { AdminSidebar } from '../components/AdminSidebar';
import { AdminHeader } from '../components/AdminHeader';
import { AdminMobileDrawer } from '../components/AdminMobileDrawer';
import { storesService } from '../services/stores.service';

export const AdminLayout: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    return document.body.classList.contains('dark');
  });
  const [pendingStoresCount, setPendingStoresCount] = useState(0);

  // Sync dark mode class on body
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [darkMode]);

  // Load active pending applications count
  const updatePendingCount = () => {
    const stores = storesService.getStores();
    const count = stores.filter(s => s.status === 'Submitted' || s.status === 'Under Review').length;
    setPendingStoresCount(count);
  };

  useEffect(() => {
    updatePendingCount();
    const interval = setInterval(updatePendingCount, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      {/* Sidebar for Desktop */}
      <AdminSidebar
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        pendingStoresCount={pendingStoresCount}
      />

      {/* Mobile Drawer */}
      <AdminMobileDrawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        pendingStoresCount={pendingStoresCount}
      />

      {/* Main Content Layout Wrapper */}
      <div
        className={`flex flex-col min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-68'
        }`}
      >
        {/* Top Header */}
        <AdminHeader
          onMenuToggle={() => setMobileMenuOpen(true)}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />

        {/* Dynamic Route Content */}
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8 max-w-[1600px] w-full mx-auto box-border">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
export default AdminLayout;
