import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import RegisterPage from "./pages/RegisterPage";
import ShirtDetailPage from "./pages/ShirtDetailPage";
import ShirtFormPage from "./pages/ShirtFormPage";
import ShirtListPage from "./pages/ShirtListPage";

export default function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected pages: redirect to /login without a session */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/shirts" replace />} />
          <Route path="/shirts" element={<ShirtListPage />} />
          <Route path="/shirts/new" element={<ShirtFormPage />} />
          <Route path="/shirts/:id" element={<ShirtDetailPage />} />
          <Route path="/shirts/:id/edit" element={<ShirtFormPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
