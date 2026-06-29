"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  Calendar,
  IndianRupee,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// Zod validation schemas
const IncomeSchema = z.object({
  amount: z.coerce.number().positive("Amount must be a positive number"),
  source: z.enum(["Salary", "Freelancing", "Investments", "Scholarship", "Other"]),
  date: z.string().min(1, "Date is required"),
  notes: z.string().optional().default(""),
});

type IncomeFormValues = z.infer<typeof IncomeSchema>;

export default function IncomePage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [incomes, setIncomes] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 1,
    totalCount: 0,
  });

  // Filters state
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("All");

  // Dialog forms state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<any | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<IncomeFormValues>({
    resolver: zodResolver(IncomeSchema) as any,
    defaultValues: {
      amount: "" as any,
      source: "Salary",
      date: new Date().toISOString().substring(0, 10),
      notes: "",
    },
  });

  const fetchIncomes = async (page = 1) => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: String(page),
        limit: String(pagination.limit),
        source: sourceFilter,
        search,
      });

      const res = await fetch(`/api/income?${queryParams.toString()}`);
      const data = await res.json();
      if (data.success) {
        setIncomes(data.incomes);
        setPagination(data.pagination);
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Load Error",
        description: "Failed to retrieve income items.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncomes(1);
  }, [sourceFilter, search]);

  const handleOpenAdd = () => {
    setEditingIncome(null);
    reset({
      amount: "" as any,
      source: "Salary",
      date: new Date().toISOString().substring(0, 10),
      notes: "",
    });
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (income: any) => {
    setEditingIncome(income);
    setValue("amount", income.amount);
    setValue("source", income.source);
    setValue("date", new Date(income.date).toISOString().substring(0, 10));
    setValue("notes", income.notes || "");
    setIsDialogOpen(true);
  };

  const onSubmit = async (values: IncomeFormValues) => {
    setFormLoading(true);
    try {
      const url = editingIncome ? `/api/income/${editingIncome._id}` : "/api/income";
      const method = editingIncome ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json();
      if (data.success) {
        toast({
          title: editingIncome ? "Record Updated" : "Deposit Logged",
          description: editingIncome
            ? "Your income item was updated successfully."
            : "New income amount added to cash reserves.",
          variant: "success",
        });
        setIsDialogOpen(false);
        fetchIncomes(pagination.page);
      } else {
        toast({
          title: "Execution Error",
          description: data.error || "Something went wrong.",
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
    if (!confirm("Are you sure you want to delete this income record?")) return;
    try {
      const res = await fetch(`/api/income/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast({
          title: "Record Deleted",
          description: "Income record removed successfully.",
          variant: "success",
        });
        fetchIncomes(pagination.page);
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
          <h2 className="text-xl font-bold tracking-tight">Income Management</h2>
          <p className="text-xs text-muted-foreground font-medium">
            Monitor and record your incoming deposits, salary, and capital gains
          </p>
        </div>
        <Button onClick={handleOpenAdd} className="sm:w-auto self-start">
          <Plus className="h-4 w-4" />
          Log Income
        </Button>
      </div>

      {/* Stats Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground block font-semibold">
                Total Inflow
              </span>
              <span className="text-xl sm:text-2xl font-bold mt-1 block">
                ₹
                {incomes.reduce((sum, i) => sum + i.amount, 0).toFixed(2)}
              </span>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-primary flex items-center justify-center">
              <TrendingUp className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters & Table Card */}
      <Card className="overflow-hidden">
        <div className="p-5 border-b border-border flex flex-col md:flex-row gap-4 items-center justify-between bg-card/40">
          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-3 h-4.5 w-4.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 pl-9 pr-4 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter className="h-4.5 w-4.5 text-muted-foreground shrink-0" />
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="h-11 px-3 w-full md:w-48 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
            >
              <option value="All">All Sources</option>
              <option value="Salary">Salary</option>
              <option value="Freelancing">Freelancing</option>
              <option value="Investments">Investments</option>
              <option value="Scholarship">Scholarship</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {/* Table Area */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : incomes.length === 0 ? (
            <div className="py-16 text-center text-sm text-muted-foreground">
              No income records found. Click "Log Income" to get started!
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/20 text-xs text-muted-foreground font-semibold">
                  <th className="p-4">Date</th>
                  <th className="p-4">Source</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Notes</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {incomes.map((income) => (
                  <tr
                    key={income._id}
                    className="border-b border-border hover:bg-muted/15 transition-colors text-sm"
                  >
                    <td className="p-4 font-mono text-xs">
                      {new Date(income.date).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        {income.source}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-primary">
                      +₹{income.amount.toFixed(2)}
                    </td>
                    <td className="p-4 text-muted-foreground truncate max-w-[200px]">
                      {income.notes || "—"}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(income)}
                          className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(income._id)}
                          className="p-2 rounded-lg border border-border text-destructive hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
        {pagination.totalPages > 1 && (
          <div className="p-5 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Showing Page {pagination.page} of {pagination.totalPages} ({pagination.totalCount}{" "}
              records total)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                disabled={pagination.page <= 1}
                onClick={() => fetchIncomes(pagination.page - 1)}
                className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchIncomes(pagination.page + 1)}
                className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* CRUD Add/Edit Dialog */}
      <Dialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        title={editingIncome ? "Edit Income Record" : "Log New Inflow"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
                <IndianRupee className="h-3.5 w-3.5" /> Amount
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="2500.00"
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
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                Source
              </label>
              <select
                {...register("source")}
                className="w-full h-11 px-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
              >
                <option value="Salary">Salary</option>
                <option value="Freelancing">Freelancing</option>
                <option value="Investments">Investments</option>
                <option value="Scholarship">Scholarship</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground block mb-1.5 flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> Date
            </label>
            <input
              type="date"
              required
              {...register("date")}
              className={`w-full h-11 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all ${
                errors.date ? "border-destructive focus:ring-destructive/20" : "border-border"
              }`}
            />
            {errors.date && (
              <p className="text-[10px] text-destructive mt-1 font-semibold">
                {errors.date.message}
              </p>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
              Notes / Description
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Monthly corporate paycheck"
              {...register("notes")}
              className="w-full p-4 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none"
            />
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
              {editingIncome ? "Save Changes" : "Record Income"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
