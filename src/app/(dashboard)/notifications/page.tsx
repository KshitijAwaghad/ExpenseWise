"use client";

import React, { useState, useEffect } from "react";
import {
  Bell,
  Trash2,
  Check,
  CheckSquare,
  AlertTriangle,
  Award,
  BookOpen,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function NotificationsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications");
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Load Error",
        description: "Failed to load notification feed.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAllRead = async () => {
    try {
      const res = await fetch("/api/notifications", { method: "PUT" });
      const data = await res.json();
      if (data.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        setUnreadCount(0);
        toast({
          title: "Inboxes Updated",
          description: "All notifications marked as read.",
          variant: "success",
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const markRead = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications/${id}`, { method: "PUT" });
      const data = await res.json();
      if (data.success) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, read: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setNotifications((prev) => prev.filter((n) => n._id !== id));
        // Recalculate unread if deleted item was unread
        const notif = notifications.find((n) => n._id === id);
        if (notif && !notif.read) {
          setUnreadCount((c) => Math.max(0, c - 1));
        }
        toast({
          title: "Notification Deleted",
          description: "Item dismissed successfully.",
          variant: "success",
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getNotifIcon = (type: string) => {
    switch (type) {
      case "budget":
        return (
          <div className="h-9 w-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
        );
      case "goal":
        return (
          <div className="h-9 w-9 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
            <Award className="h-5 w-5" />
          </div>
        );
      case "welcome":
        return (
          <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-primary flex items-center justify-center shrink-0">
            <CheckSquare className="h-5 w-5" />
          </div>
        );
      default:
        return (
          <div className="h-9 w-9 rounded-xl bg-slate-500/10 text-slate-500 flex items-center justify-center shrink-0">
            <Bell className="h-5 w-5" />
          </div>
        );
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Title block */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Notification Center</h2>
          <p className="text-xs text-muted-foreground font-medium">
            Manage alerts and updates regarding budgets, goals, and platform notices
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchNotifications}
            className="p-2.5 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground"
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          {unreadCount > 0 && (
            <Button size="sm" onClick={markAllRead} className="h-9.5 text-xs py-0">
              <Check className="h-4 w-4" /> Mark all read
            </Button>
          )}
        </div>
      </div>

      {/* List Card */}
      <Card>
        <CardHeader className="pb-3 border-b border-border bg-card/45">
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="h-4.5 w-4.5 text-primary" /> Notifications Feed
            {unreadCount > 0 && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-destructive text-destructive-foreground">
                {unreadCount} unread
              </span>
            )}
          </CardTitle>
          <CardDescription>A chronological view of system events</CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border/80 px-6 py-0">
          {loading ? (
            <div className="py-6 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-16 text-center text-sm text-muted-foreground">
              You are all caught up! No notifications registered.
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif._id}
                className={`py-4 flex gap-4 transition-colors ${
                  notif.read ? "opacity-75" : "bg-primary/5 dark:bg-emerald-500/5 -mx-6 px-6"
                }`}
              >
                {getNotifIcon(notif.type)}
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-foreground text-sm">{notif.title}</span>
                    <span className="text-[10px] text-muted-foreground font-medium">
                      {new Date(notif.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {notif.message}
                  </p>
                  <div className="flex gap-4 pt-1 text-[10px]">
                    {!notif.read && (
                      <button
                        onClick={() => markRead(notif._id)}
                        className="text-primary font-bold hover:underline"
                      >
                        Mark as read
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(notif._id)}
                      className="text-destructive font-semibold hover:underline flex items-center gap-0.5"
                    >
                      <Trash2 className="h-3 w-3" /> Dismiss
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
