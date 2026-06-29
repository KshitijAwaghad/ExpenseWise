"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Wallet,
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  HelpCircle,
  TrendingDown,
  ArrowRight,
  RefreshCw,
  Calendar,
  IndianRupee,
} from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// Zod validation schemas
const BudgetSchema = z.object({
  category: z.enum([
    "Food",
    "Transport",
    "Shopping",
    "Education",
    "Health",
    "Entertainment",
    "Bills",
    "Travel",
    "Others",
  ]),
  amount: z.coerce.number().positive("Budget limit must be a positive number"),
  month: z.string().regex(/^\d{4}-\d{2}$/, "Month must be in YYYY-MM format"),
});

type BudgetFormValues = z.infer<typeof BudgetSchema>;

export default function BudgetsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [budgets, setBudgets] = useState<any[]>([]);
  const [monthFilter, setMonthFilter] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<any | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<BudgetFormValues>({
    resolver: zodResolver(BudgetSchema) as any,
    defaultValues: {
      category: "Food",
      amount: "" as any,
      month: "",
    },
  });

  // Calculate current month code
  const getTodayMonthStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  };

  useEffect(() => {
    setMonthFilter(getTodayMonthStr());
  }, []);

  const fetchBudgets = async () => {
    if (!monthFilter) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/budgets?month=${monthFilter}`);
      const data = await res.json();
      if (data.success) {
        setBudgets(data.budgets);
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Load Error",
        description: "Failed to load budget plans.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, [monthFilter]);

  const handleOpenAdd = () => {
    setEditingBudget(null);
    reset({
      category: "Food",
      amount: "" as any,
      month: monthFilter,
    });
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (budget: any) => {
    setEditingBudget(budget);
    setValue("category", budget.category);
    setValue("amount", budget.amount);
    setValue("month", budget.month);
    setIsDialogOpen(true);
  };

  const onSubmit = async (values: BudgetFormValues) => {
    setFormLoading(true);
    try {
      const res = await fetch("/api/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json();
      if (data.success) {
        toast({
          title: "Budget Configured",
          description: `Budget for ${values.category} has been saved.`,
          variant: "success",
        });
        setIsDialogOpen(false);
        fetchBudgets();
      } else {
        toast({
          title: "Setup Error",
          description: data.error || "Failed to set budget.",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this budget plan?")) return;
    try {
      const res = await fetch(`/api/budgets/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast({
          title: "Budget Deleted",
          description: "Monthly budget limit deleted.",
          variant: "success",
        });
        fetchBudgets();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Aggregates
  const totalBudgeted = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const remainingTotal = Math.max(0, totalBudgeted - totalSpent);
  const totalUtilization = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;

  // SVG Circular progress configurations
  const radius = 24;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="space-y-6">
      {/* Title section */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Budget Planner</h2>
          <p className="text-xs text-muted-foreground font-medium">
            Plan monthly envelopes, view real-time spending, and configure warnings
          </p>
        </div>
        <div className="flex gap-2.5 self-start sm:self-auto">
          <input
            type="month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="h-11 px-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm font-semibold shrink-0"
          />
          <Button onClick={handleOpenAdd}>
            <Plus className="h-4 w-4" />
            Set Budget
          </Button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground block font-semibold">Total Budgeted</span>
              <span className="text-xl font-bold mt-1 block">₹{totalBudgeted.toFixed(2)}</span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-emerald-500/10 text-primary flex items-center justify-center">
              <Wallet className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground block font-semibold">Total Spent</span>
              <span className="text-xl font-bold mt-1 block">₹{totalSpent.toFixed(2)}</span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-red-500/10 text-destructive flex items-center justify-center">
              <TrendingDown className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground block font-semibold">Total Remaining</span>
              <span className="text-xl font-bold mt-1 block">₹{remainingTotal.toFixed(2)}</span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <CheckCircle className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground block font-semibold">Utilization Rate</span>
              <span className="text-xl font-bold mt-1 block">{totalUtilization.toFixed(0)}%</span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-slate-500/10 text-slate-500 flex items-center justify-center">
              <Wallet className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Grid of Budget Category Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : budgets.length === 0 ? (
        <div className="py-20 text-center text-sm text-muted-foreground bg-card rounded-2xl border border-border">
          No budgets configured for this month. Set one up to start managing spending!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {budgets.map((budget) => {
            const isExceeded = budget.spent >= budget.amount;
            const is90 = !isExceeded && budget.utilization >= 0.9;
            const is80 = !isExceeded && !is90 && budget.utilization >= 0.8;

            let badgeColor = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
            let badgeText = "On Track";
            let Icon = CheckCircle;

            if (isExceeded) {
              badgeColor = "bg-red-500/10 text-destructive";
              badgeText = "Exceeded";
              Icon = AlertCircle;
            } else if (is90) {
              badgeColor = "bg-amber-500/10 text-amber-600 dark:text-amber-400";
              badgeText = "90% Utilized";
              Icon = AlertTriangle;
            } else if (is80) {
              badgeColor = "bg-amber-500/5 text-amber-500";
              badgeText = "80% Utilized";
              Icon = AlertTriangle;
            }

            const strokeDashoffset = circumference - Math.min(1, budget.utilization) * circumference;

            return (
              <Card key={budget.id} className="relative hover:shadow-md transition-shadow">
                <CardHeader className="pb-3 flex flex-row items-start justify-between">
                  <div>
                    <CardTitle className="text-base font-bold">{budget.category}</CardTitle>
                    <CardDescription>{monthFilter} Budget Envelope</CardDescription>
                  </div>

                  {/* Circular progress meter */}
                  <div className="relative h-12 w-12 flex items-center justify-center shrink-0">
                    <svg className="h-12 w-12 transform -rotate-90">
                      <circle
                        cx="24"
                        cy="24"
                        r={radius}
                        className="stroke-muted fill-transparent stroke-[3.5]"
                      />
                      <circle
                        cx="24"
                        cy="24"
                        r={radius}
                        className={`fill-transparent stroke-[3.5] transition-all duration-300 ${
                          isExceeded
                            ? "stroke-destructive"
                            : is90 || is85(is80, is90)
                            ? "stroke-amber-500"
                            : "stroke-emerald-500"
                        }`}
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                      />
                    </svg>
                    <span className="absolute text-[9px] font-bold text-foreground">
                      {Math.round(budget.utilization * 100)}%
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Utilisation bars */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-muted-foreground">Spent</span>
                      <span>
                        ₹{budget.spent.toFixed(2)} of ₹{budget.amount.toFixed(2)}
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${
                          isExceeded ? "bg-destructive" : is90 || is85(is80, is90) ? "bg-amber-500" : "bg-primary"
                        }`}
                        style={{ width: `${Math.min(100, budget.utilization * 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Remaining Budget & Warning Badges */}
                  <div className="flex justify-between items-center pt-2 border-t border-border/60 text-xs">
                    <div>
                      <span className="text-[10px] text-muted-foreground block font-semibold">
                        Remaining
                      </span>
                      <span
                        className={`text-sm font-bold ${
                          isExceeded ? "text-destructive" : "text-foreground"
                        }`}
                      >
                        ₹{budget.remaining.toFixed(2)}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${badgeColor}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {badgeText}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2.5 justify-end pt-2">
                    <button
                      onClick={() => handleOpenEdit(budget)}
                      className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(budget.id)}
                      className="p-2 rounded-lg border border-border text-destructive hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* CRUD dialog form */}
      <Dialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        title={editingBudget ? "Update Budget Envelope" : "Setup Category Budget"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
              Category
            </label>
            <select
              disabled={!!editingBudget} // lock category on edit
              {...register("category")}
              className="w-full h-11 px-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm disabled:opacity-60"
            >
              <option value="Food">Food</option>
              <option value="Transport">Transport</option>
              <option value="Shopping">Shopping</option>
              <option value="Education">Education</option>
              <option value="Health">Health</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Bills">Bills</option>
              <option value="Travel">Travel</option>
              <option value="Others">Others</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
                <IndianRupee className="h-3.5 w-3.5" /> Budget Limit
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="500.00"
                {...register("amount")}
                className={`w-full h-11 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all ${
                  errors.amount ? "border-destructive focus:ring-destructive/20" : "border-border"
                }`}
              />
              {errors.amount && (
                <p className="text-[10px] text-destructive mt-1 font-semibold">
                  {errors.amount.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> Target Month
              </label>
              <input
                type="month"
                required
                {...register("month")}
                className={`w-full h-11 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all ${
                  errors.month ? "border-destructive focus:ring-destructive/20" : "border-border"
                }`}
              />
              {errors.month && (
                <p className="text-[10px] text-destructive mt-1 font-semibold">
                  {errors.month.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-2.5 justify-end pt-2 border-t border-border mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              className="h-10"
            >
              Cancel
            </Button>
            <Button type="submit" loading={formLoading} className="h-10">
              Save Envelope
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}

const is85 = (is80: boolean, is90: boolean) => {
  return is80 || is90;
};
