"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuthStore } from "@/store/authStore";
import { useToast } from "@/context/ToastContext";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Mail, Lock, AlertCircle } from "lucide-react";

// Form validation schema
const LoginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof LoginSchema>;

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuthStore();
  const { toast } = useToast();
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(LoginSchema) as any,
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();

      if (data.success && data.user) {
        setUser(data.user);
        toast({
          title: "Welcome back!",
          description: `Logged in successfully as ${data.user.name}`,
          variant: "success",
        });
        router.push(callbackUrl);
        router.refresh();
      } else {
        setErrorMsg(data.error || "Invalid email or password");
        toast({
          title: "Authentication Failed",
          description: data.error || "Invalid email or password",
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
    <Card className="w-full max-w-md shadow-2xl glass">
      <CardHeader className="text-center pb-2">
        <img
          src="/logo.png"
          alt="ExpenseWise Logo"
          className="mx-auto h-10 w-10 rounded-full object-cover mb-4 shadow-md"
        />
        <CardTitle className="text-2xl font-extrabold tracking-tight">
          Sign In to ExpenseWise
        </CardTitle>
        <CardDescription>
          Enter your details below to log in to your account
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
              <Mail className="h-3.5 w-3.5" /> Email Address
            </label>
            <input
              type="email"
              placeholder="email@example.com"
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
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                <Lock className="h-3.5 w-3.5" /> Password
              </label>
            </div>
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
            Sign In
          </Button>

          <div className="text-center pt-2">
            <span className="text-xs text-muted-foreground">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-primary hover:underline"
              >
                Create one now
              </Link>
            </span>
          </div>

        </form>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors">
      <Suspense
        fallback={
          <div className="flex items-center justify-center p-6 bg-card border border-border rounded-2xl w-full max-w-md h-96 shadow-lg glass">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
          </div>
        }
      >
        <LoginFormContent />
      </Suspense>
    </div>
  );
}
