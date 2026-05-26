import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./pages/public/HomePage";
import PropertyDetailPage from "./pages/public/PropertyDetailPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminSettingsPage from "./pages/admin/AdminSettingsPage";
import SellerDashboardPage from "./pages/seller/SellerDashboardPage";
import SellerPropertiesPage from "./pages/seller/SellerPropertiesPage";
import SellerCreatePropertyPage from "./pages/seller/SellerCreatePropertyPage";
import SellerEditPropertyPage from "./pages/seller/SellerEditPropertyPage";
import SellerPropertyMediaPage from "./pages/seller/SellerPropertyMediaPage";
import SellerInquiriesPage from "./pages/seller/SellerInquiriesPage";
import BuyerDashboardPage from "./pages/buyer/BuyerDashboardPage";
import NotificationsPage from "./pages/NotificationsPage";
import { getUser, isLoggedIn } from "./utils/authStorage";

function ProtectedRoute({
  children,
  allowedRole,
}: {
  children: ReactNode;
  allowedRole: "admin" | "seller" | "buyer";
}) {
  const user = getUser();

  if (!isLoggedIn() || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.accountType !== allowedRole) {
    if (user.accountType === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (user.accountType === "seller") {
      return <Navigate to="/seller/dashboard" replace />;
    }

    return <Navigate to="/buyer/dashboard" replace />;
  }

  return children;
}

function ProtectedLoggedInRoute({ children }: { children: ReactNode }) {
  const user = getUser();

  if (!isLoggedIn() || !user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/properties/:propertyId" element={<PropertyDetailPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/notifications"
        element={
          <ProtectedLoggedInRoute>
            <NotificationsPage />
          </ProtectedLoggedInRoute>
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/properties"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/settings"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminSettingsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/seller/dashboard"
        element={
          <ProtectedRoute allowedRole="seller">
            <SellerDashboardPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/seller/properties"
        element={
          <ProtectedRoute allowedRole="seller">
            <SellerPropertiesPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/seller/properties/create"
        element={
          <ProtectedRoute allowedRole="seller">
            <SellerCreatePropertyPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/seller/properties/edit/:propertyId"
        element={
          <ProtectedRoute allowedRole="seller">
            <SellerEditPropertyPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/seller/properties/media/:propertyId"
        element={
          <ProtectedRoute allowedRole="seller">
            <SellerPropertyMediaPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/seller/inquiries"
        element={
          <ProtectedRoute allowedRole="seller">
            <SellerInquiriesPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/buyer/dashboard"
        element={
          <ProtectedRoute allowedRole="buyer">
            <BuyerDashboardPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}