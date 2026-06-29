"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuthStore } from "@/store/authStore";
import { useToast } from "@/context/ToastContext";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Mail, Lock, User, AlertCircle } from "lucide-react";

// Form validation schema
const RegisterSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type RegisterFormValues = z.infer<typeof RegisterSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const { toast } = useToast();
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();

      if (data.success && data.user) {
        setUser(data.user);
        toast({
          title: "Account Created!",
          description: `Welcome to ExpenseWise, ${data.user.name}!`,
          variant: "success",
        });
        router.push("/dashboard");
        router.refresh();
      } else {
        setErrorMsg(data.error || "Failed to create account");
        toast({
          title: "Registration Failed",
          description: data.error || "Please check your inputs and try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(error);
      setErrorMsg("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors">
      <Card className="w-full max-w-md shadow-2xl glass">
        <CardHeader className="text-center pb-2">
          <img
            src="/logo.png"
            alt="ExpenseWise Logo"
            className="mx-auto h-10 w-10 rounded-full object-cover mb-4 shadow-md"
          />
          <CardTitle className="text-2xl font-extrabold tracking-tight">
            Create Your Account
          </CardTitle>
          <CardDescription>
            Join ExpenseWise today and master your personal finance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200/50 dark:border-red-900/40 text-xs text-red-800 dark:text-red-300 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
                <User className="h-3.5 w-3.5" /> Full Name
              </label>
              <input
                type="text"
                placeholder="Jane Doe"
                {...register("name")}
                className={`w-full h-11 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all ${
                  errors.name ? "border-destructive focus:ring-destructive/20" : "border-border"
                }`}
              />
              {errors.name && (
                <p className="text-[10px] text-destructive mt-1 font-semibold">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
                <Mail className="h-3.5 w-3.5" /> Email Address
              </label>
              <input
                type="email"
                placeholder="jane@example.com"
                {...register("email")}
                className={`w-full h-11 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all ${
                  errors.email ? "border-destructive focus:ring-destructive/20" : "border-border"
                }`}
              />
              {errors.email && (
                <p className="text-[10px] text-destructive mt-1 font-semibold">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
                <Lock className="h-3.5 w-3.5" /> Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                {...register("password")}
                className={`w-full h-11 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all ${
                  errors.password ? "border-destructive focus:ring-destructive/20" : "border-border"
                }`}
              />
              {errors.password && (
                <p className="text-[10px] text-destructive mt-1 font-semibold">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button type="submit" loading={loading} className="w-full mt-2">
              Sign Up
            </Button>

            <div className="text-center pt-2">
              <span className="text-xs text-muted-foreground">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-bold text-primary hover:underline"
                >
                  Sign In
                </Link>
              </span>
            </div>

          </form>
        </CardContent>
      </Card>
    </div>
  );
}
