"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export default function ProtectedRoute({
  children,
  requireAdmin = false,
  message = "You must be logged in to access this page.",
}) {
  const { authReady, isAuthenticated, isAdmin } = useAuth();
  const router = useRouter();
  const alertedRef = useRef(false);

  const allowed = requireAdmin ? isAdmin : isAuthenticated;

  useEffect(() => {
    if (authReady && !allowed) {
      if (!alertedRef.current) {
        alertedRef.current = true;
        toast.warning(message);
      }
      router.replace("/login");
    }
  }, [authReady, allowed, message, router]);

  if (!authReady || !allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <p className="text-sm font-medium text-slate-500">Checking session…</p>
        </div>
      </div>
    );
  }

  return children;
}
