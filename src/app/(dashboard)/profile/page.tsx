"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  User,
  Mail,
  Lock,
  Camera,
  Trash2,
  AlertOctagon,
  Key,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useToast } from "@/context/ToastContext";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Validation schemas
const ProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
});

type ProfileFormValues = z.infer<typeof ProfileSchema>;

const PasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Confirm password must be at least 6 characters"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type PasswordFormValues = z.infer<typeof PasswordSchema>;

export default function ProfilePage() {
  const router = useRouter();
  const { user, setUser } = useAuthStore();
  const { toast } = useToast();

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: errorsProfile },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(ProfileSchema),
    values: {
      name: user?.name || "",
      email: user?.email || "",
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    reset: resetPassword,
    formState: { errors: errorsPassword },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(PasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onUpdateProfile = async (values: ProfileFormValues) => {
    setProfileLoading(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        toast({
          title: "Profile Updated",
          description: "Your details have been saved successfully.",
          variant: "success",
        });
      } else {
        toast({
          title: "Update Failed",
          description: data.error || "Unable to save changes.",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setProfileLoading(false);
    }
  };

  const onChangePassword = async (values: PasswordFormValues) => {
    setPasswordLoading(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast({
          title: "Password Changed",
          description: "Your password was updated successfully.",
          variant: "success",
        });
        resetPassword();
      } else {
        toast({
          title: "Update Failed",
          description: data.error || "Failed to update password.",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setAvatarLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/receipts/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.success && data.receiptUrl) {
        // Update user profile with new avatar URL
        const profileRes = await fetch("/api/auth/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: user?.name,
            email: user?.email,
            avatar: data.receiptUrl,
          }),
        });
        const profileData = await profileRes.json();
        if (profileData.success && profileData.user) {
          setUser(profileData.user);
          toast({
            title: "Avatar Updated",
            description: "Profile photo updated successfully.",
            variant: "success",
          });
        }
      } else {
        toast({
          title: "Upload Failed",
          description: data.error || "Unable to upload image.",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleCloseAccount = async () => {
    const doubleCheck = confirm(
      "WARNING: This action is permanent! Closing your account will permanently delete all transaction logs, budget plans, goals, and profile information. Are you sure you want to proceed?"
    );
    if (!doubleCheck) return;

    try {
      const res = await fetch("/api/auth/profile", { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setUser(null);
        toast({
          title: "Account Closed",
          description: "Your account and data have been wiped from our system.",
          variant: "success",
        });
        router.push("/");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">User Profile</h2>
        <p className="text-xs text-muted-foreground font-medium">
          Manage your account profile details, avatars, and sign-in credentials
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Avatar Card */}
        <Card className="flex flex-col items-center justify-center p-6 text-center h-fit">
          <div className="relative group rounded-full overflow-hidden h-28 w-28 border border-border shadow-sm mb-4">
            <img
              src={user?.avatar || "https://api.dicebear.com/7.x/initials/svg?seed=User"}
              alt={user?.name}
              className="h-full w-full object-cover bg-muted"
            />
            <button
              onClick={() => avatarInputRef.current?.click()}
              disabled={avatarLoading}
              className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[10px] font-bold"
            >
              <Camera className="h-5 w-5 mb-1" />
              Change
            </button>
            <input
              type="file"
              ref={avatarInputRef}
              onChange={handleAvatarUpload}
              className="hidden"
              accept="image/*"
            />
          </div>
          <h3 className="font-bold text-base">{user?.name}</h3>
        </Card>

        {/* Profile and Password Columns */}
        <div className="md:col-span-2 space-y-6">
          {/* Edit Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="h-4.5 w-4.5 text-primary" /> Profile Information
              </CardTitle>
              <CardDescription>Update your name and email address</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitProfile(onUpdateProfile)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
                      <User className="h-3.5 w-3.5" /> Full Name
                    </label>
                    <input
                      type="text"
                      {...registerProfile("name")}
                      className={`w-full h-11 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all ${
                        errorsProfile.name ? "border-destructive focus:ring-destructive/20" : "border-border"
                      }`}
                    />
                    {errorsProfile.name && (
                      <p className="text-[10px] text-destructive mt-1 font-semibold">
                        {errorsProfile.name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5" /> Email Address
                    </label>
                    <input
                      type="email"
                      {...registerProfile("email")}
                      className={`w-full h-11 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all ${
                        errorsProfile.email ? "border-destructive focus:ring-destructive/20" : "border-border"
                      }`}
                    />
                    {errorsProfile.email && (
                      <p className="text-[10px] text-destructive mt-1 font-semibold">
                        {errorsProfile.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" loading={profileLoading} className="h-10">
                    Save Changes
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Change Password */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Key className="h-4.5 w-4.5 text-indigo-500" /> Security Credentials
              </CardTitle>
              <CardDescription>Update password to protect your logs</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitPassword(onChangePassword)} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
                    <Lock className="h-3.5 w-3.5" /> Current Password
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    {...registerPassword("currentPassword")}
                    className={`w-full h-11 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all ${
                      errorsPassword.currentPassword ? "border-destructive focus:ring-destructive/20" : "border-border"
                    }`}
                  />
                  {errorsPassword.currentPassword && (
                    <p className="text-[10px] text-destructive mt-1 font-semibold">
                      {errorsPassword.currentPassword.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
                      <Lock className="h-3.5 w-3.5" /> New Password
                    </label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      {...registerPassword("newPassword")}
                      className={`w-full h-11 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all ${
                        errorsPassword.newPassword ? "border-destructive focus:ring-destructive/20" : "border-border"
                      }`}
                    />
                    {errorsPassword.newPassword && (
                      <p className="text-[10px] text-destructive mt-1 font-semibold">
                        {errorsPassword.newPassword.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
                      <Lock className="h-3.5 w-3.5" /> Confirm Password
                    </label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      {...registerPassword("confirmPassword")}
                      className={`w-full h-11 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all ${
                        errorsPassword.confirmPassword ? "border-destructive focus:ring-destructive/20" : "border-border"
                      }`}
                    />
                    {errorsPassword.confirmPassword && (
                      <p className="text-[10px] text-destructive mt-1 font-semibold">
                        {errorsPassword.confirmPassword.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" loading={passwordLoading} className="h-10">
                    Change Password
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Close Account (Danger Zone) */}
          <Card className="border-red-200/60 dark:border-red-950/40 bg-red-50/20 dark:bg-red-950/5">
            <CardHeader>
              <CardTitle className="text-base text-destructive flex items-center gap-2">
                <AlertOctagon className="h-4.5 w-4.5" /> Danger Zone
              </CardTitle>
              <CardDescription>Wipe your financial profile permanently</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-muted-foreground leading-relaxed max-w-md">
                Closing your account initiates a cascading deletion, dismissing all stored incomes,
                expenses, budgets, savings goals, and notification logs. This cannot be undone.
              </p>
              <Button
                variant="destructive"
                onClick={handleCloseAccount}
                className="h-10 shrink-0 font-bold"
              >
                <Trash2 className="h-4 w-4" />
                Close Account
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
