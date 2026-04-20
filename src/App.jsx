import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Public Components
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import AnnouncementBar from './components/AnnouncementBar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import FloatingCart from './components/FloatingCart';

import Home from './pages/Home';
import Collection from './pages/Collection';
import ProductDetail from './pages/ProductDetail';
import AboutUs from './pages/AboutUs';
import Checkout from './pages/Checkout';

// Admin Pages
import AdminRoute from './admin/components/AdminRoute';
import AdminLayout from './admin/components/AdminLayout';
import AdminLogin from './admin/pages/AdminLogin';
import Dashboard from './admin/pages/Dashboard';
import Products from './admin/pages/Products';
import AddProduct from './admin/pages/AddProduct';
import EditProduct from './admin/pages/EditProduct';
import Orders from './admin/pages/Orders';
import Reviews from './admin/pages/Reviews';
import Settings from './admin/pages/Settings';
import Categories from './admin/pages/Categories';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOpenCart = () => setCartOpen(true);
    window.addEventListener('openCart', handleOpenCart);
    return () => window.removeEventListener('openCart', handleOpenCart);
  }, []);

  const handleOrderClick = (product = null) => {
    navigate('/collection');
  };

  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public Segment */}
        <Route element={
          <div className="min-h-screen flex flex-col font-sans bg-white overflow-x-hidden selection:bg-navy selection:text-white">
            <Header onMenuClick={() => setSidebarOpen(true)} onCartClick={() => setCartOpen(true)} />
            <AnnouncementBar />
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
            <FloatingCart onOpen={() => setCartOpen(true)} />
            
            <main className="flex-1 flex flex-col w-full">
              <Outlet />
            </main>

            <Footer />
          </div>
        }>
          <Route path="/" element={<Home onOrderClick={handleOrderClick} />} />
          <Route path="/collection" element={<Collection onOrderClick={handleOrderClick} />} />
          <Route path="/product/:id" element={<ProductDetail onOrderClick={handleOrderClick} />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/checkout" element={<Checkout />} />
        </Route>

        {/* Admin Segment */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="products/add" element={<AddProduct />} />
          <Route path="products/edit/:id" element={<EditProduct />} />
          <Route path="orders" element={<Orders />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="settings" element={<Settings />} />
          <Route path="categories" element={<Categories />} />
        </Route>
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <ToastProvider>
          <Router>
            <AppContent />
          </Router>
        </ToastProvider>
      </CartProvider>
    </AuthProvider>
  );
}
