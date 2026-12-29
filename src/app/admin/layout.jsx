import ProtectedRoute from "@/components/ProtectedRoute";
import AdminLayout from "@/components/AdminLayout";

export default function Layout({ children }) {
  return (
    <ProtectedRoute
      requireAdmin
      message="You must sign in as an admin to access this page."
    >
      <AdminLayout>{children}</AdminLayout>
    </ProtectedRoute>
  );
}
