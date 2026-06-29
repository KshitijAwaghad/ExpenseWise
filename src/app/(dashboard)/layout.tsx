"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useToast } from "@/context/ToastContext";
import {
  LayoutDashboard,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Target,
  BarChart3,
  Bell,
  User,
  ShieldAlert,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  RefreshCw,
} from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, logout, checkAuth } = useAuthStore();
  const { toast } = useToast();
  const pathname = usePathname();
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [loadingNotifs, setLoadingNotifs] = useState(false);

  // Sync theme state with DOM class
  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  // Fetch notifications helper
  const fetchNotifications = async () => {
    if (!user) return;
    setLoadingNotifs(true);
    try {
      const res = await fetch("/api/notifications");
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications.slice(0, 5)); // Keep top 5 for drop-down
        setUnreadCount(data.unreadCount);
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setLoadingNotifs(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      // Poll notifications every 60 seconds
      const interval = setInterval(fetchNotifications, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const markAllNotifsRead = async () => {
    try {
      const res = await fetch("/api/notifications", { method: "PUT" });
      const data = await res.json();
      if (data.success) {
        setUnreadCount(0);
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        toast({
          title: "Notifications Updated",
          description: "All notifications marked as read.",
          variant: "success",
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    const success = await logout();
    if (success) {
      toast({
        title: "Logged Out",
        description: "You have been logged out of your account.",
        variant: "success",
      });
      router.push("/login");
    } else {
      toast({
        title: "Logout Failed",
        description: "Unable to sign out. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Navigation items config
  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Income", href: "/income", icon: ArrowDownLeft },
    { name: "Expenses", href: "/expenses", icon: ArrowUpRight },
    { name: "Budgets", href: "/budgets", icon: Wallet },
    { name: "Savings Goals", href: "/savings", icon: Target },
    { name: "Reports", href: "/reports", icon: BarChart3 },
    { name: "Profile", href: "/profile", icon: User },
  ];

  // Render Loader if auth check is running
  if (loading && !user) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground animate-pulse">
            Loading ExpenseWise...
          </p>
        </div>
      </div>
    );
  }

  // Double check client side redirect (Middleware handles initial hits, but this is a fail-safe)
  if (!loading && !user) {
    router.push("/login");
    return null;
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* 1. Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col bg-card border-r border-border h-full shrink-0">
        <div className="flex items-center gap-2 px-6 h-16 border-b border-border">
          <img
            src="/logo.png"
            alt="ExpenseWise Logo"
            className="h-8 w-8 rounded-full object-cover shadow-md"
          />
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">
            ExpenseWise
          </span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/15"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-destructive hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors duration-200"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* 2. Mobile Sidebar Overlay drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-background/80 backdrop-blur-sm">
          <div className="relative flex w-64 max-w-xs flex-col bg-card border-r border-border p-4 animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between h-12 mb-6">
              <span className="font-bold text-lg bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">
                ExpenseWise
              </span>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1 rounded-lg border border-border hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-border mt-auto">
              <button
                onClick={() => {
                  setSidebarOpen(false);
                  handleLogout();
                }}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-destructive hover:bg-red-50 dark:hover:bg-red-950/20"
              >
                <LogOut className="h-5 w-5 shrink-0" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Main Workspace Container */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Header */}
        <header className="h-16 border-b border-border bg-card/85 backdrop-blur-md flex items-center justify-between px-6 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 -ml-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-bold text-lg md:text-xl capitalize">
              {pathname === "/dashboard"
                ? "Overview"
                : pathname.split("/").filter(Boolean)[0]?.replace("-", " ") || "Overview"}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors border border-transparent hover:border-border"
              title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
            >
              {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>

            {/* Notifications Center Badge */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors border border-transparent hover:border-border relative"
                title="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {notifDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setNotifDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 bg-card rounded-xl border border-border shadow-xl z-30 py-2 animate-in fade-in-50 slide-in-from-top-3 duration-200">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-border">
                      <span className="font-semibold text-sm">Notifications</span>
                      <div className="flex gap-2">
                        <button
                          onClick={fetchNotifications}
                          className="text-xs text-muted-foreground hover:text-foreground p-1 rounded hover:bg-muted"
                          title="Refresh"
                        >
                          <RefreshCw className={`h-3 w-3 ${loadingNotifs ? "animate-spin" : ""}`} />
                        </button>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllNotifsRead}
                            className="text-xs text-primary font-medium hover:underline"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="max-h-64 overflow-y-auto px-1 py-1">
                      {notifications.length === 0 ? (
                        <div className="py-6 text-center text-xs text-muted-foreground">
                          No notifications.
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif._id}
                            className={`p-3 rounded-lg text-xs leading-normal transition-colors ${
                              notif.read ? "hover:bg-muted/40" : "bg-muted/50 hover:bg-muted"
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-semibold">{notif.title}</span>
                              <span className="text-[10px] text-muted-foreground">
                                {new Date(notif.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-muted-foreground">{notif.message}</p>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="border-t border-border mt-1 pt-1 text-center">
                      <Link
                        href="/notifications"
                        onClick={() => setNotifDropdownOpen(false)}
                        className="block py-2 text-xs text-primary font-semibold hover:underline"
                      >
                        View All Notifications
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-1.5 p-1 rounded-full border border-border hover:bg-muted transition-colors pr-3"
              >
                <img
                  src={user?.avatar || "https://api.dicebear.com/7.x/initials/svg?seed=User"}
                  alt={user?.name}
                  className="h-8 w-8 rounded-full border border-border bg-muted object-cover"
                />
                <span className="hidden sm:inline-block text-xs font-semibold max-w-[80px] truncate">
                  {user?.name}
                </span>
                <ChevronDown className="h-4 w-4 text-muted-foreground hidden sm:block" />
              </button>

              {/* Profile Dropdown Menu */}
              {profileDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setProfileDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 bg-card rounded-xl border border-border shadow-xl z-30 py-1.5 animate-in fade-in-50 slide-in-from-top-3 duration-200">
                    <div className="px-4 py-2 border-b border-border mb-1">
                      <p className="font-semibold text-sm truncate">{user?.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    </div>

                    <Link
                      href="/profile"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    >
                      <User className="h-4 w-4" />
                      My Profile
                    </Link>

                    <hr className="border-border my-1" />

                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        handleLogout();
                      }}
                      className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-destructive hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* 4. Page Content area */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50/50 dark:bg-slate-900/30">
          {children}
        </main>
      </div>
    </div>
  );
}
