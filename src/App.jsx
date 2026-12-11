import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { RestaurantProvider } from './context/RestaurantContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Home from './pages/public/Home';

import Dashboard from './pages/admin/Dashboard';
import Orders from './pages/admin/Orders';
import Menu from './pages/admin/Menu';
import Categories from './pages/admin/Categories';
import Reservations from './pages/admin/Reservations';
import Tables from './pages/admin/Tables';
import Customers from './pages/admin/Customers';
import Employees from './pages/admin/Employees';
import Inventory from './pages/admin/Inventory';
import Analytics from './pages/admin/Analytics';
import Settings from './pages/admin/Settings';

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();
  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/'} replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <RestaurantProvider>
            <Routes>
              {/* Public Restaurant Website */}
              <Route path="/" element={<Home />} />

              {/* Auth Routes */}
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <Login />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <Register />
                  </PublicOnlyRoute>
                }
              />

              {/* Protected Admin Dashboard Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="orders" element={<Orders />} />
                <Route path="menu" element={<Menu />} />
                <Route path="categories" element={<Categories />} />
                <Route path="reservations" element={<Reservations />} />
                <Route path="tables" element={<Tables />} />
                <Route path="customers" element={<Customers />} />
                <Route path="employees" element={<Employees />} />
                <Route path="inventory" element={<Inventory />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="settings" element={<Settings />} />
              </Route>

              {/* Fallback Redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </RestaurantProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

