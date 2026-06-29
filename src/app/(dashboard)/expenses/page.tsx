"use client";

import React, { useState, useEffect, useRef } from "react";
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
  UploadCloud,
  FileText,
  Image as ImageIcon,
  X,
  Eye,
  TrendingDown,
  ArrowUpDown,
} from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// Zod validation schemas
const ExpenseSchema = z.object({
  amount: z.coerce.number().positive("Amount must be a positive number"),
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
  paymentMethod: z.enum(["UPI", "Cash", "Debit Card", "Credit Card", "Net Banking"]),
  date: z.string().min(1, "Date is required"),
  notes: z.string().optional().default(""),
  receiptUrl: z.string().optional().default(""),
});

type ExpenseFormValues = z.infer<typeof ExpenseSchema>;

export default function ExpensesPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 1,
    totalCount: 0,
  });

  // Filters and Sorting state
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [sortBy, setSortBy] = useState("date"); // 'date' | 'amount'
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Dialog forms state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<any | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  // Receipt Preview Dialog
  const [viewingReceiptUrl, setViewingReceiptUrl] = useState<string | null>(null);

  // File Upload State
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadedReceiptUrl, setUploadedReceiptUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(ExpenseSchema) as any,
    defaultValues: {
      amount: "" as any,
      category: "Food",
      paymentMethod: "UPI",
      date: new Date().toISOString().substring(0, 10),
      notes: "",
      receiptUrl: "",
    },
  });

  const fetchExpenses = async (page = 1) => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: String(page),
        limit: String(pagination.limit),
        category: categoryFilter,
        paymentMethod: paymentFilter,
        search,
        sortBy,
        sortOrder,
      });

      const res = await fetch(`/api/expenses?${queryParams.toString()}`);
      const data = await res.json();
      if (data.success) {
        setExpenses(data.expenses);
        setPagination(data.pagination);
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Load Error",
        description: "Failed to retrieve expense items.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses(1);
  }, [categoryFilter, paymentFilter, search, sortBy, sortOrder]);

  const handleOpenAdd = () => {
    setEditingExpense(null);
    setUploadedReceiptUrl("");
    reset({
      amount: "" as any,
      category: "Food",
      paymentMethod: "UPI",
      date: new Date().toISOString().substring(0, 10),
      notes: "",
      receiptUrl: "",
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (expense: any) => {
    setEditingExpense(expense);
    setUploadedReceiptUrl(expense.receiptUrl || "");
    setValue("amount", expense.amount);
    setValue("category", expense.category);
    setValue("paymentMethod", expense.paymentMethod);
    setValue("date", new Date(expense.date).toISOString().substring(0, 10));
    setValue("notes", expense.notes || "");
    setValue("receiptUrl", expense.receiptUrl || "");
    setIsFormOpen(true);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/receipts/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.success) {
        setUploadedReceiptUrl(data.receiptUrl);
        setValue("receiptUrl", data.receiptUrl);
        toast({
          title: "Receipt Uploaded",
          description: "File registered successfully.",
          variant: "success",
        });
      } else {
        toast({
          title: "Upload Failed",
          description: data.error || "Unable to upload document.",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Upload Failed",
        description: "Network error during upload.",
        variant: "destructive",
      });
    } finally {
      setUploadingFile(false);
    }
  };

  const onSubmit = async (values: ExpenseFormValues) => {
    setFormLoading(true);
    try {
      const url = editingExpense ? `/api/expenses/${editingExpense._id}` : "/api/expenses";
      const method = editingExpense ? "PUT" : "POST";

      const payload = {
        ...values,
        receiptUrl: uploadedReceiptUrl,
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        toast({
          title: editingExpense ? "Record Updated" : "Expense Logged",
          description: editingIncomeAlertDescription(data),
          variant: "success",
        });
        setIsFormOpen(false);
        fetchExpenses(pagination.page);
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

  const editingIncomeAlertDescription = (data: any) => {
    return editingExpense ? "Your expense item was updated successfully." : "New expense amount recorded.";
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this expense record?")) return;
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast({
          title: "Record Deleted",
          description: "Expense record removed successfully.",
          variant: "success",
        });
        fetchExpenses(pagination.page);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  // Extract all non-empty receipts for the gallery
  const receiptsList = expenses.filter((e) => e.receiptUrl);

  return (
    <div className="space-y-6">
      {/* Title section */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Expense Management</h2>
          <p className="text-xs text-muted-foreground font-medium">
            Track category spending, manage receipts, and check budget utilization
          </p>
        </div>
        <Button onClick={handleOpenAdd} className="sm:w-auto self-start">
          <Plus className="h-4 w-4" />
          Log Expense
        </Button>
      </div>

      {/* Stats Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground block font-semibold">
                Total Expenses
              </span>
              <span className="text-xl sm:text-2xl font-bold mt-1 block">
                ₹
                {expenses.reduce((sum, e) => sum + e.amount, 0).toFixed(2)}
              </span>
            </div>
            <div className="h-10 w-10 rounded-xl bg-red-500/10 text-destructive flex items-center justify-center">
              <TrendingDown className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters & Table Card */}
      <Card>
        <div className="p-5 border-b border-border flex flex-col xl:flex-row gap-4 items-center justify-between bg-card/40">
          {/* Search bar */}
          <div className="relative w-full xl:w-80">
            <Search className="absolute left-3 top-3 h-4.5 w-4.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 pl-9 pr-4 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
            />
          </div>

          {/* Filters Selects */}
          <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto">
            <div className="flex items-center gap-1.5 w-full sm:w-48">
              <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-11 px-3 w-full rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
              >
                <option value="All">All Categories</option>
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

            <div className="flex items-center gap-1.5 w-full sm:w-48">
              <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="h-11 px-3 w-full rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
              >
                <option value="All">All Methods</option>
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Debit Card">Debit Card</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Net Banking">Net Banking</option>
              </select>
            </div>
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
          ) : expenses.length === 0 ? (
            <div className="py-16 text-center text-sm text-muted-foreground">
              No expense records found. Click "Log Expense" to get started!
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/20 text-xs text-muted-foreground font-semibold">
                  <th className="p-4 cursor-pointer hover:bg-muted/30" onClick={() => toggleSort("date")}>
                    <div className="flex items-center gap-1">
                      Date <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </th>
                  <th className="p-4">Category</th>
                  <th className="p-4 cursor-pointer hover:bg-muted/30" onClick={() => toggleSort("amount")}>
                    <div className="flex items-center gap-1">
                      Amount <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </th>
                  <th className="p-4">Method</th>
                  <th className="p-4">Receipt</th>
                  <th className="p-4">Notes</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr
                    key={expense._id}
                    className="border-b border-border hover:bg-muted/15 transition-colors text-sm"
                  >
                    <td className="p-4 font-mono text-xs">
                      {new Date(expense.date).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <span className="h-2 w-2 rounded-full bg-indigo-500" />
                        {expense.category}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-destructive">
                      -₹{expense.amount.toFixed(2)}
                    </td>
                    <td className="p-4 text-xs font-semibold text-muted-foreground">
                      {expense.paymentMethod}
                    </td>
                    <td className="p-4">
                      {expense.receiptUrl ? (
                        <button
                          onClick={() => setViewingReceiptUrl(expense.receiptUrl)}
                          className="flex items-center gap-1 text-xs text-primary font-semibold hover:underline"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </button>
                      ) : (
                        <span className="text-muted-foreground text-xs">—</span>
                      )}
                    </td>
                    <td className="p-4 text-muted-foreground truncate max-w-[150px]">
                      {expense.notes || "—"}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(expense)}
                          className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(expense._id)}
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
                onClick={() => fetchExpenses(pagination.page - 1)}
                className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchExpenses(pagination.page + 1)}
                className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Visual Receipt Gallery Widget */}
      {receiptsList.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ImageIcon className="h-4.5 w-4.5 text-indigo-500" /> Receipt Gallery
            </CardTitle>
            <CardDescription>A list of uploaded payment receipts from transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
              {receiptsList.map((exp) => (
                <div
                  key={exp._id}
                  onClick={() => setViewingReceiptUrl(exp.receiptUrl)}
                  className="relative aspect-square rounded-xl border border-border overflow-hidden cursor-pointer bg-muted/30 group hover:border-primary/50 transition-colors flex items-center justify-center"
                >
                  {exp.receiptUrl.startsWith("data:application/pdf;") ? (
                    <div className="flex flex-col items-center gap-1 text-muted-foreground p-3 text-center">
                      <FileText className="h-8 w-8 text-primary" />
                      <span className="text-[10px] font-semibold truncate max-w-full">
                        {exp.notes || exp.category}
                      </span>
                    </div>
                  ) : (
                    <>
                      <img
                        src={exp.receiptUrl}
                        alt={exp.notes || exp.category}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Eye className="h-5 w-5 text-white" />
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* CRUD Form Dialog */}
      <Dialog
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingExpense ? "Edit Expense Item" : "Log New Expense"}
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
                placeholder="45.50"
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
                Category
              </label>
              <select
                {...register("category")}
                className="w-full h-11 px-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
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
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                Payment Method
              </label>
              <select
                {...register("paymentMethod")}
                className="w-full h-11 px-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Debit Card">Debit Card</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Net Banking">Net Banking</option>
              </select>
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
          </div>

          {/* Receipt Upload area */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
              Receipt Attachment (Optional)
            </label>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              accept=".jpg,.jpeg,.png,.pdf"
            />
            {uploadedReceiptUrl ? (
              <div className="flex items-center justify-between p-3.5 rounded-xl border border-primary/25 bg-primary/5 text-xs text-primary">
                <div className="flex items-center gap-2 truncate">
                  <FileText className="h-4.5 w-4.5 shrink-0" />
                  <span className="truncate font-semibold">Receipt attached</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setViewingReceiptUrl(uploadedReceiptUrl)}
                    className="hover:underline font-bold"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUploadedReceiptUrl("");
                      setValue("receiptUrl", "");
                    }}
                    className="text-destructive font-bold"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={uploadingFile}
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-20 border-2 border-dashed border-border hover:border-primary/50 rounded-xl flex flex-col items-center justify-center gap-1.5 text-xs text-muted-foreground hover:bg-muted/20 transition-all"
              >
                <UploadCloud className={`h-5 w-5 ${uploadingFile ? "animate-bounce" : ""}`} />
                <span>
                  {uploadingFile ? "Uploading receipt file..." : "Upload Receipt (JPG, PNG, PDF max 5MB)"}
                </span>
              </button>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
              Notes / Description
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Organic grocery store trip"
              {...register("notes")}
              className="w-full p-4 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none"
            />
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
              {editingExpense ? "Save Changes" : "Record Expense"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Receipt Preview Lightbox Dialog */}
      <Dialog
        isOpen={!!viewingReceiptUrl}
        onClose={() => setViewingReceiptUrl(null)}
        title="Receipt Attachment Viewer"
      >
        <div className="flex items-center justify-center p-2 min-h-64">
          {viewingReceiptUrl?.startsWith("data:application/pdf;") ? (
            <div className="text-center p-8">
              <FileText className="h-16 w-16 text-primary mx-auto mb-4" />
              <p className="text-sm font-semibold mb-6">PDF Document Receipt</p>
              <a
                href={viewingReceiptUrl}
                download="receipt.pdf"
                className="inline-flex items-center justify-center bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold h-10 px-4 rounded-xl transition-colors"
              >
                Download Receipt PDF
              </a>
            </div>
          ) : (
            <img
              src={viewingReceiptUrl || ""}
              alt="Receipt Attachment"
              className="max-h-[60vh] max-w-full rounded-lg object-contain shadow"
            />
          )}
        </div>
      </Dialog>
    </div>
  );
}
