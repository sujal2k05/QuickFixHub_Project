import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import UserLoginPage from './pages/UserLoginPage';
import UserRegisterPage from './pages/UserRegisterPage';
import UserDashboardPage from './pages/UserDashboardPage';
import BookServiceStep1Page from './pages/BookServiceStep1Page';
import BookServiceStep2Page from './pages/BookServiceStep2Page';
import BookServiceStep3Page from './pages/BookServiceStep3Page';
import UserBookPage from './pages/UserBookPage';
import SearchProviderPage from './pages/SearchProviderPage';
import UserOrdersStatusPage from './pages/UserOrdersStatusPage';

import ProviderLoginPage from './pages/ProviderLoginPage';
import ProviderRegisterPage from './pages/ProviderRegisterPage';
import ProviderDashboardPage from './pages/ProviderDashboardPage';
import ProviderOrdersPage from './pages/ProviderOrdersPage';

import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminProvidersPage from './pages/AdminProvidersPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminApproveOrderPage from './pages/AdminApproveOrderPage';
import ViewOrdersPage from './pages/ViewOrdersPage';

export default function App() {
  return (
    <Routes>
      {/* Public / Home */}
      <Route path="/" element={<HomePage />} />
      <Route path="/index" element={<HomePage />} />

      {/* Customer */}
      <Route path="/userlogin" element={<UserLoginPage />} />
      <Route path="/user_register" element={<UserRegisterPage />} />
      <Route
        path="/userDashboard"
        element={
          <ProtectedRoute role="user">
            <UserDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route path="/bookServiceStep1" element={<BookServiceStep1Page />} />
      <Route path="/bookServiceStep2" element={<BookServiceStep2Page />} />
      <Route path="/bookServiceStep3" element={<BookServiceStep3Page />} />
      <Route path="/userBook" element={<UserBookPage />} />
      <Route path="/searchProvider" element={<SearchProviderPage />} />
      <Route
        path="/pending"
        element={
          <ProtectedRoute role="user">
            <UserOrdersStatusPage status="pending" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/approved"
        element={
          <ProtectedRoute role="user">
            <UserOrdersStatusPage status="approved" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/completed"
        element={
          <ProtectedRoute role="user">
            <UserOrdersStatusPage status="completed" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/disapproved"
        element={
          <ProtectedRoute role="user">
            <UserOrdersStatusPage status="disapproved" />
          </ProtectedRoute>
        }
      />

      {/* Provider */}
      <Route path="/providerLogin" element={<ProviderLoginPage />} />
      <Route path="/provider_register" element={<ProviderRegisterPage />} />
      <Route
        path="/providerDashboard"
        element={
          <ProtectedRoute role="provider">
            <ProviderDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/providerOrders"
        element={
          <ProtectedRoute role="provider">
            <ProviderOrdersPage mode="all" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/providerOrdersToday"
        element={
          <ProtectedRoute role="provider">
            <ProviderOrdersPage mode="today" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/providerOrdersLast7Days"
        element={
          <ProtectedRoute role="provider">
            <ProviderOrdersPage mode="last7days" />
          </ProtectedRoute>
        }
      />

      {/* Admin */}
      <Route path="/adminLogin" element={<AdminLoginPage />} />
      <Route
        path="/admindashboard"
        element={
          <ProtectedRoute role="admin">
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/viewAllProviders"
        element={
          <ProtectedRoute role="admin">
            <AdminProvidersPage status="pending" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/viewApprovedProviders"
        element={
          <ProtectedRoute role="admin">
            <AdminProvidersPage status="approved" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/disapprovedProvider"
        element={
          <ProtectedRoute role="admin">
            <AdminProvidersPage status="disapproved" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/viewUsers"
        element={
          <ProtectedRoute role="admin">
            <AdminUsersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/viewApproveOrder"
        element={
          <ProtectedRoute role="admin">
            <AdminApproveOrderPage />
          </ProtectedRoute>
        }
      />

      {/* Shared Orders Log */}
      <Route path="/viewOrders" element={<ViewOrdersPage />} />
      <Route path="/viewOrder" element={<ViewOrdersPage />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
