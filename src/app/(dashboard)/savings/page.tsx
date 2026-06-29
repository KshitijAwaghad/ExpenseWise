"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Target,
  Plus,
  Edit2,
  Trash2,
  Calendar,
  IndianRupee,
  TrendingUp,
  Award,
  Sparkles,
  HelpCircle,
  PiggyBank,
} from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// Zod validation schemas
const GoalSchema = z.object({
  name: z.string().trim().min(1, "Goal name is required"),
  targetAmount: z.coerce.number().positive("Target amount must be a positive number"),
  currentAmount: z.coerce.number().nonnegative("Current amount cannot be negative").default(0),
  deadline: z.string().min(1, "Deadline is required"),
});

type GoalFormValues = z.infer<typeof GoalSchema>;

// Mini schema for quick savings additions
const QuickDepositSchema = z.object({
  amountToAdd: z.coerce.number().positive("Amount must be a positive number"),
});

type QuickDepositValues = z.infer<typeof QuickDepositSchema>;

export default function SavingsGoalsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [goals, setGoals] = useState<any[]>([]);
  const [savingsRate, setSavingsRate] = useState(0);

  // Dialog forms state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<any | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  // Quick addition state
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [depositingGoal, setDepositingGoal] = useState<any | null>(null);
  const [depositLoading, setDepositLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<GoalFormValues>({
    resolver: zodResolver(GoalSchema) as any,
    defaultValues: {
      name: "",
      targetAmount: "" as any,
      currentAmount: "" as any,
      deadline: new Date().toISOString().substring(0, 10),
    },
  });

  const {
    register: registerDeposit,
    handleSubmit: handleSubmitDeposit,
    reset: resetDeposit,
    formState: { errors: errorsDeposit },
  } = useForm<QuickDepositValues>({
    resolver: zodResolver(QuickDepositSchema) as any,
    defaultValues: {
      amountToAdd: "" as any,
    },
  });

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/goals");
      const data = await res.json();
      if (data.success) {
        setGoals(data.goals);
        setSavingsRate(data.monthlySavingsRate);
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Load Error",
        description: "Failed to fetch savings targets.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleOpenAdd = () => {
    setEditingGoal(null);
    reset({
      name: "",
      targetAmount: "" as any,
      currentAmount: 0 as any,
      deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
        .toISOString()
        .substring(0, 10), // 3 months deadline default
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (goal: any) => {
    setEditingGoal(goal);
    setValue("name", goal.name);
    setValue("targetAmount", goal.targetAmount);
    setValue("currentAmount", goal.currentAmount);
    setValue("deadline", new Date(goal.deadline).toISOString().substring(0, 10));
    setIsFormOpen(true);
  };

  const handleOpenDeposit = (goal: any) => {
    setDepositingGoal(goal);
    resetDeposit({ amountToAdd: "" as any });
    setIsDepositOpen(true);
  };

  const onSubmitGoal = async (values: GoalFormValues) => {
    setFormLoading(true);
    try {
      const url = editingGoal ? `/api/goals/${editingGoal.id}` : "/api/goals";
      const method = editingGoal ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json();
      if (data.success) {
        toast({
          title: editingGoal ? "Target Modified" : "Target Created",
          description: `Savings target "${values.name}" configured.`,
          variant: "success",
        });
        setIsFormOpen(false);
        fetchGoals();
      } else {
        toast({
          title: "Execution Error",
          description: data.error || "Unable to save target.",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFormLoading(false);
    }
  };

  const onSubmitDeposit = async (values: QuickDepositValues) => {
    if (!depositingGoal) return;
    setDepositLoading(true);

    try {
      const newAmount = depositingGoal.currentAmount + values.amountToAdd;

      const res = await fetch(`/api/goals/${depositingGoal.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentAmount: newAmount }),
      });

      const data = await res.json();
      if (data.success) {
        toast({
          title: "Goal Updated",
          description: `Added ₹${values.amountToAdd} to "${depositingGoal.name}"!`,
          variant: "success",
        });
        setIsDepositOpen(false);
        fetchGoals();
      } else {
        toast({
          title: "Deposit Error",
          description: data.error || "Failed to update savings.",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDepositLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this savings goal?")) return;
    try {
      const res = await fetch(`/api/goals/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast({
          title: "Goal Deleted",
          description: "Savings target removed successfully.",
          variant: "success",
        });
        fetchGoals();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title section */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Savings Goals</h2>
          <p className="text-xs text-muted-foreground font-medium">
            Define savings goals, allocate assets, and track forecast projections
          </p>
        </div>
        <Button onClick={handleOpenAdd} className="sm:w-auto self-start">
          <Plus className="h-4 w-4" />
          Create Goal
        </Button>
      </div>

      {/* Stats Widget */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground block font-semibold">
                Current Monthly Savings Rate
              </span>
              <span className="text-xl sm:text-2xl font-bold mt-1 block text-emerald-600 dark:text-emerald-400">
                ₹{savingsRate.toFixed(2)}
              </span>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-primary flex items-center justify-center">
              <TrendingUp className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Goal Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : goals.length === 0 ? (
        <div className="py-20 text-center text-sm text-muted-foreground bg-card rounded-2xl border border-border">
          No active savings targets. Create a savings goal (e.g. New Laptop, Emergency Fund) to begin!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((goal) => {
            const isCompleted = goal.currentAmount >= goal.targetAmount;
            return (
              <Card key={goal.id} className="hover:shadow-md transition-all">
                <CardHeader className="pb-3 flex flex-row justify-between items-start">
                  <div>
                    <CardTitle className="text-base font-bold flex items-center gap-1.5">
                      <Target className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
                      {goal.name}
                    </CardTitle>
                    <CardDescription>
                      Deadline: {new Date(goal.deadline).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  {isCompleted && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-primary text-[10px] font-bold uppercase tracking-wider">
                      Completed 🎉
                    </span>
                  )}
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Progress info */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-muted-foreground">Saved Progress</span>
                      <span>
                        ₹{goal.currentAmount.toFixed(2)} of ₹{goal.targetAmount.toFixed(2)}
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, goal.progress * 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Projections Alert Card */}
                  <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 text-xs flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-indigo-500 shrink-0" />
                    <span className="font-semibold text-indigo-900 dark:text-indigo-200">
                      {goal.forecastMessage}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-border/60">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpenDeposit(goal)}
                      disabled={isCompleted}
                      className="h-8 py-0 px-3"
                    >
                      <PiggyBank className="h-4.5 w-4.5 text-emerald-500" />
                      Add Savings
                    </Button>

                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(goal)}
                        className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(goal.id)}
                        className="p-1.5 rounded-lg border border-border text-destructive hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Goal Add/Edit Form Dialog */}
      <Dialog
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingGoal ? "Edit Savings Target" : "Create Savings Target"}
      >
        <form onSubmit={handleSubmit(onSubmitGoal)} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
              Goal Target Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Emergency Fund, New Macbook"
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
                <IndianRupee className="h-3.5 w-3.5" /> Target Amount
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="2000.00"
                {...register("targetAmount")}
                className={`w-full h-11 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all ${
                  errors.targetAmount ? "border-destructive focus:ring-destructive/20" : "border-border"
                }`}
              />
              {errors.targetAmount && (
                <p className="text-[10px] text-destructive mt-1 font-semibold">
                  {errors.targetAmount.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
                <IndianRupee className="h-3.5 w-3.5" /> Initial Savings
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0"
                {...register("currentAmount")}
                className="w-full h-11 px-4 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> Target Deadline Date
            </label>
            <input
              type="date"
              required
              {...register("deadline")}
              className={`w-full h-11 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all ${
                errors.deadline ? "border-destructive focus:ring-destructive/20" : "border-border"
              }`}
            />
            {errors.deadline && (
              <p className="text-[10px] text-destructive mt-1 font-semibold">
                {errors.deadline.message}
              </p>
            )}
          </div>

          <div className="flex gap-2.5 justify-end pt-2 border-t border-border mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsFormOpen(false)}
              className="h-10"
            >
              Cancel
            </Button>
            <Button type="submit" loading={formLoading} className="h-10">
              Save Target
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Quick Deposit Dialog */}
      <Dialog
        isOpen={isDepositOpen}
        onClose={() => setIsDepositOpen(false)}
        title={`Add Savings to "${depositingGoal?.name || ""}"`}
      >
        <form onSubmit={handleSubmitDeposit(onSubmitDeposit)} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
              <IndianRupee className="h-3.5 w-3.5" /> Amount to Transfer
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="100.00"
              {...registerDeposit("amountToAdd")}
              className={`w-full h-11 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all ${
                errorsDeposit.amountToAdd ? "border-destructive focus:ring-destructive/20" : "border-border"
              }`}
            />
            {errorsDeposit.amountToAdd && (
              <p className="text-[10px] text-destructive mt-1 font-semibold">
                {errorsDeposit.amountToAdd.message}
              </p>
            )}
            <span className="text-[10px] text-muted-foreground mt-1.5 block leading-relaxed">
              * This will increase the goal's current saved amount. Make sure you have deposits in hand!
            </span>
          </div>

          <div className="flex gap-2.5 justify-end pt-2 border-t border-border mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDepositOpen(false)}
              className="h-10"
            >
              Cancel
            </Button>
            <Button type="submit" loading={depositLoading} className="h-10">
              Add Savings
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
