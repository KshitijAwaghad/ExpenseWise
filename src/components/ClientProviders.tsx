"use client";

import React, { useEffect } from "react";
import { ToastProvider } from "@/context/ToastContext";
import { useAuthStore } from "@/store/authStore";

export default function ClientProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  const checkAuth = useAuthStore((state) => state.checkAuth);

  useEffect(() => {
    // Check authentication status on startup
    checkAuth();
  }, [checkAuth]);

  return <ToastProvider>{children}</ToastProvider>;
}
