"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  PieChart as PieChartIcon,
  IndianRupee,
  Briefcase,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import * as XLSX from "xlsx";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";

// Category colors matching spec
const COLORS = ["#10B981", "#6366F1", "#3B82F6", "#F59E0B", "#EF4444", "#EC4899", "#8B5CF6", "#14B8A6", "#64748B"];

export default function ReportsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState("30d"); // "7d", "30d", "thisMonth", "12m"
  const [data, setData] = useState<any>(null);

  const fetchReportsData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/reports?range=${range}`);
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Load Error",
        description: "Failed to compile financial reports.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, [range]);

  // Client-Side CSV Export
  const exportToCSV = () => {
    if (!data || !data.recentTransactions) return;

    const headers = ["Date", "Type", "Category/Source", "Amount (₹)", "Payment Method", "Notes"];
    const rows = data.recentTransactions.map((tx: any) => [
      new Date(tx.date).toLocaleDateString(),
      tx.type.toUpperCase(),
      tx.categoryOrSource,
      tx.amount,
      tx.paymentMethod || "—",
      tx.notes || "",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e: any) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ExpenseWise_Report_${range}_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "CSV Exported",
      description: "Report data spreadsheet downloaded successfully.",
      variant: "success",
    });
  };

  // Client-Side Excel Workbook Export (xlsx)
  const exportToExcel = () => {
    if (!data) return;

    const wb = XLSX.utils.book_new();

    // 1. Summary Sheet
    const summaryData = [
      ["ExpenseWise Financial Report Summary"],
      ["Generated On", new Date().toLocaleString()],
      ["Reporting Range", range.toUpperCase()],
      [],
      ["Metric", "Value (₹)"],
      ["Total Income Inflows", data.summary.totalIncome],
      ["Total Expense Outflows", data.summary.totalExpenses],
      ["Net Cash Flow Surplus", data.summary.currentBalance],
      ["Savings Rate (%)", `${data.summary.savingsRate.toFixed(1)}%`],
      ["Budget Utilization (%)", `${data.summary.budgetUtilization.toFixed(1)}%`],
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, "Overview Summary");

    // 2. Transactions Sheet
    const txData = [
      ["Date", "Transaction Type", "Category / Source", "Amount (₹)", "Payment Method", "Notes Description"],
      ...data.recentTransactions.map((tx: any) => [
        new Date(tx.date).toLocaleDateString(),
        tx.type.toUpperCase(),
        tx.categoryOrSource,
        tx.amount,
        tx.paymentMethod || "—",
        tx.notes || "",
      ]),
    ];
    const wsTx = XLSX.utils.aoa_to_sheet(txData);
    XLSX.utils.book_append_sheet(wb, wsTx, "All Transactions");

    // Save File
    XLSX.writeFile(wb, `ExpenseWise_Workbook_${range}_${new Date().toISOString().substring(0, 10)}.xlsx`);

    toast({
      title: "Excel Exported",
      description: "Workbook spreadsheet generated and downloaded.",
      variant: "success",
    });
  };

  // Client-Side Print PDF
  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  const { summary, trend, categoryBreakdown, paymentMethodBreakdown, recentTransactions } = data || {
    summary: { totalIncome: 0, totalExpenses: 0, currentBalance: 0, savingsRate: 0, budgetUtilization: 0 },
    trend: [],
    categoryBreakdown: [],
    paymentMethodBreakdown: [],
    recentTransactions: [],
  };

  return (
    <div className="space-y-6 print:p-0 print:space-y-4">
      {/* Title section */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 print:hidden">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Reports & Analytics</h2>
          <p className="text-xs text-muted-foreground font-medium">
            Generate printable reports, monitor cash flows, and export spread files
          </p>
        </div>

        {/* Date Filters */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Calendar className="h-4.5 w-4.5 text-muted-foreground shrink-0" />
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="h-11 px-3 w-40 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm font-semibold"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="thisMonth">This Month</option>
            <option value="12m">Last 12 Months</option>
          </select>
        </div>
      </div>

      {/* Export Options toolbar */}
      <div className="p-4 bg-card border border-border rounded-2xl flex flex-wrap items-center justify-between gap-3 print:hidden">
        <span className="text-xs font-semibold text-muted-foreground">Export Formats:</span>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={exportToCSV}
            className="inline-flex items-center gap-1.5 border border-border bg-background hover:bg-muted text-xs font-semibold px-4 py-2.5 rounded-xl transition-all"
          >
            <Download className="h-3.5 w-3.5" /> CSV Sheet
          </button>
          <button
            onClick={exportToExcel}
            className="inline-flex items-center gap-1.5 border border-border bg-background hover:bg-muted text-xs font-semibold px-4 py-2.5 rounded-xl transition-all"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-500" /> Excel Workbook
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm"
          >
            <Printer className="h-3.5 w-3.5" /> Print / Save PDF
          </button>
        </div>
      </div>

      {/* Corporate Report Header (Visible only when printing) */}
      <div className="hidden print:flex flex-col border-b border-border pb-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="ExpenseWise Logo"
              className="h-8 w-8 rounded-full object-cover shadow-sm"
            />
            <span className="font-bold text-lg text-foreground">ExpenseWise Financial Statement</span>
          </div>
          <span className="text-xs text-muted-foreground">Generated: {new Date().toLocaleDateString()}</span>
        </div>
        <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed">
          Report range: {range.toUpperCase()} • All figures in INR (₹). This report summarizes account transactions, category budgets, and savings rates compiled by the smart AI engine.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="print:shadow-none print:border-border">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground block font-semibold">Total Revenue Inflows</span>
              <span className="text-xl font-bold mt-1 block text-primary">+₹{summary.totalIncome.toFixed(2)}</span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-emerald-500/10 text-primary flex items-center justify-center print:hidden">
              <TrendingUp className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card className="print:shadow-none print:border-border">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground block font-semibold">Total Operating Outflows</span>
              <span className="text-xl font-bold mt-1 block text-destructive">-₹{summary.totalExpenses.toFixed(2)}</span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-red-500/10 text-destructive flex items-center justify-center print:hidden">
              <TrendingDown className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card className="print:shadow-none print:border-border">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground block font-semibold">Net Surplus Balance</span>
              <span className="text-xl font-bold mt-1 block">
                {summary.currentBalance >= 0 ? "+" : "-"}₹{Math.abs(summary.currentBalance).toFixed(2)}
              </span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center print:hidden">
              <IndianRupee className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trends Graph */}
      <Card className="print:break-inside-avoid">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Printer className="h-4.5 w-4.5 text-primary print:hidden" />
            Cash Flow Trend Analysis
          </CardTitle>
          <CardDescription>Visual comparison of deposits vs payouts over range</CardDescription>
        </CardHeader>
        <CardContent className="h-80 pb-2">
          {trend.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
              No trend logs in chosen range.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="reportsIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="reportsExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="dateStr" tick={{ fontSize: 9 }} tickLine={false} />
                <YAxis tick={{ fontSize: 9 }} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "12px",
                    fontSize: "11px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#10B981"
                  strokeWidth={1.5}
                  fillOpacity={1}
                  fill="url(#reportsIncome)"
                  name="Inflow"
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="#EF4444"
                  strokeWidth={1.5}
                  fillOpacity={1}
                  fill="url(#reportsExpense)"
                  name="Outflow"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Breakdowns Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:break-inside-avoid">
        {/* Category breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <PieChartIcon className="h-4.5 w-4.5 text-indigo-500 print:hidden" />
              Category Allocations
            </CardTitle>
            <CardDescription>Total expenditure distributions by tags</CardDescription>
          </CardHeader>
          <CardContent className="h-64 flex flex-col justify-center">
            {categoryBreakdown.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                No expense allocations.
              </div>
            ) : (
              <div className="h-full flex flex-col justify-between">
                <div className="h-40 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryBreakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={65}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {categoryBreakdown.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: any) => `₹${Number(val).toFixed(2)}`}
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "12px",
                          fontSize: "11px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* Custom Legend */}
                <div className="flex flex-wrap gap-x-3 gap-y-1 justify-center text-[10px] text-muted-foreground font-semibold px-2">
                  {categoryBreakdown.slice(0, 5).map((entry: any, index: number) => (
                    <div key={entry.category} className="flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span>
                        {entry.category} ({entry.percentage.toFixed(0)}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment Methods breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Briefcase className="h-4.5 w-4.5 text-primary print:hidden" />
              Payment Channels
            </CardTitle>
            <CardDescription>Debit volumes segmented by payment types</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            {paymentMethodBreakdown.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                No channel allocations recorded.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={paymentMethodBreakdown} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="method" tick={{ fontSize: 9 }} tickLine={false} />
                  <YAxis tick={{ fontSize: 9 }} tickLine={false} />
                  <Tooltip
                    formatter={(val: any) => `₹${Number(val).toFixed(2)}`}
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "12px",
                      fontSize: "11px",
                    }}
                  />
                  <Bar dataKey="value" fill="#6366F1" radius={[4, 4, 0, 0]} name="Volume (₹)" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Printable transactions table */}
      <Card className="print:break-inside-avoid">
        <CardHeader>
          <CardTitle className="text-base">Transactions Log Summary</CardTitle>
          <CardDescription>List of transactions matching chosen range filters</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {recentTransactions.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              No transactions recorded in range.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/20 text-muted-foreground font-semibold">
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Type</th>
                  <th className="p-3.5">Category/Source</th>
                  <th className="p-3.5">Payment Method</th>
                  <th className="p-3.5">Notes</th>
                  <th className="p-3.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((tx: any) => {
                  const isIncome = tx.type === "income";
                  return (
                    <tr key={tx.id} className="border-b border-border hover:bg-muted/10">
                      <td className="p-3.5 font-mono">{new Date(tx.date).toLocaleDateString()}</td>
                      <td className="p-3.5 font-semibold capitalize">{tx.type}</td>
                      <td className="p-3.5 font-semibold">{tx.categoryOrSource}</td>
                      <td className="p-3.5 text-muted-foreground">{tx.paymentMethod || "—"}</td>
                      <td className="p-3.5 text-muted-foreground truncate max-w-[150px]">{tx.notes || "—"}</td>
                      <td className={`p-3.5 text-right font-bold ${isIncome ? "text-primary" : "text-destructive"}`}>
                        {isIncome ? "+" : "-"}₹{tx.amount.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
