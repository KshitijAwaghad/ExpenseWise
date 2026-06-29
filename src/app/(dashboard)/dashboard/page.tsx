"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  IndianRupee,
  Percent,
  Wallet,
  Sparkles,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowRight,
  Target,
  Plus,
  RefreshCw,
  AlertTriangle,
  Award,
  Clock,
  Info,
  CheckCircle2,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/context/ToastContext";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// Category colors matching design spec
const COLORS = [
  "#10B981", // Emerald (Primary)
  "#6366F1", // Indigo (Accent)
  "#3B82F6", // Blue
  "#F59E0B", // Amber
  "#EF4444", // Red
  "#EC4899", // Pink
  "#8B5CF6", // Purple
  "#14B8A6", // Teal
  "#64748B", // Slate
];

export default function DashboardPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [reportsData, setReportsData] = useState<any>(null);
  const [insights, setInsights] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [reportsRes, insightsRes, goalsRes] = await Promise.all([
        fetch("/api/reports?range=thisMonth"),
        fetch("/api/insights"),
        fetch("/api/goals"),
      ]);

      const reportsJson = await reportsRes.json();
      const insightsJson = await insightsRes.json();
      const goalsJson = await goalsRes.json();

      if (reportsJson.success) setReportsData(reportsJson);
      if (insightsJson.success) setInsights(insightsJson.insights);
      if (goalsJson.success) setGoals(goalsJson.goals.slice(0, 3)); // show top 3 goals
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
      toast({
        title: "Load Error",
        description: "Failed to fetch overview metrics.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getInsightIcon = (iconName: string) => {
    switch (iconName) {
      case "TrendingUp":
        return <TrendingUp className="h-5 w-5 text-emerald-500 shrink-0" />;
      case "TrendingDown":
        return <TrendingDown className="h-5 w-5 text-indigo-500 shrink-0" />;
      case "AlertTriangle":
        return <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />;
      case "Award":
        return <Award className="h-5 w-5 text-yellow-500 shrink-0" />;
      case "Clock":
        return <Clock className="h-5 w-5 text-blue-500 shrink-0" />;
      default:
        return <Info className="h-5 w-5 text-slate-500 shrink-0" />;
    }
  };

  const getInsightBg = (type: string) => {
    switch (type) {
      case "success":
        return "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/40 text-emerald-900 dark:text-emerald-100";
      case "warning":
        return "bg-amber-50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/40 text-amber-900 dark:text-amber-100";
      case "error":
        return "bg-red-50 dark:bg-red-950/20 border-red-100 dark:border-red-900/40 text-red-900 dark:text-red-100";
      default:
        return "bg-slate-50 dark:bg-slate-900/30 border-slate-100 dark:border-slate-800/40 text-slate-900 dark:text-slate-100";
    }
  };

  // 1. Loading Skeletons
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-28" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>

        {/* Charts & Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 lg:col-span-2 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-80 lg:col-span-2 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  const summary = reportsData?.summary || {
    totalIncome: 0,
    totalExpenses: 0,
    currentBalance: 0,
    savingsRate: 0,
    budgetUtilization: 0,
    totalBudgetLimit: 0,
  };

  const trendData = reportsData?.trend || [];
  const categoryData = reportsData?.categoryBreakdown || [];
  const recentTransactions = reportsData?.recentTransactions || [];

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Financial Dashboard
          </h2>
          <p className="text-xs text-muted-foreground">
            Welcome back! Here is a summary of your cash flow this month.
          </p>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={fetchDashboardData}
            className="inline-flex items-center gap-1.5 border border-border bg-card hover:bg-muted text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <Link
            href="/expenses"
            className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Log Expense
          </Link>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {/* Card 1: Balance */}
        <Card className="hover:-translate-y-0.5 duration-200">
          <CardContent className="p-5 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">Current Balance</span>
              <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-primary flex items-center justify-center">
                <IndianRupee className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold tracking-tight">
                ₹{summary.currentBalance.toFixed(2)}
              </h3>
              <p className="text-[10px] text-muted-foreground mt-1">Total surplus capital</p>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Income */}
        <Card className="hover:-translate-y-0.5 duration-200">
          <CardContent className="p-5 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">Monthly Income</span>
              <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-primary flex items-center justify-center">
                <ArrowDownLeft className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold tracking-tight">
                ₹{summary.totalIncome.toFixed(2)}
              </h3>
              <p className="text-[10px] text-emerald-500 font-medium mt-1 flex items-center gap-0.5">
                Active deposits this cycle
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Expenses */}
        <Card className="hover:-translate-y-0.5 duration-200">
          <CardContent className="p-5 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">Monthly Expenses</span>
              <div className="h-8 w-8 rounded-lg bg-red-500/10 text-destructive flex items-center justify-center">
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold tracking-tight">
                ₹{summary.totalExpenses.toFixed(2)}
              </h3>
              <p className="text-[10px] text-muted-foreground mt-1">Outgoing debits registered</p>
            </div>
          </CardContent>
        </Card>

        {/* Card 4: Savings Rate */}
        <Card className="hover:-translate-y-0.5 duration-200">
          <CardContent className="p-5 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">Savings Rate</span>
              <div className="h-8 w-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                <Percent className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold tracking-tight">
                {summary.savingsRate.toFixed(0)}%
              </h3>
              <div className="w-full bg-muted rounded-full h-1 mt-2">
                <div
                  className="bg-indigo-500 h-1 rounded-full"
                  style={{ width: `${Math.min(100, Math.max(0, summary.savingsRate))}%` }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 5: Budget Utilization */}
        <Card className="hover:-translate-y-0.5 duration-200">
          <CardContent className="p-5 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">Budget Utilized</span>
              <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-primary flex items-center justify-center">
                <Wallet className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold tracking-tight">
                {summary.budgetUtilization.toFixed(0)}%
              </h3>
              <div className="w-full bg-muted rounded-full h-1 mt-2">
                <div
                  className={`h-1 rounded-full ${
                    summary.budgetUtilization > 100
                      ? "bg-destructive"
                      : summary.budgetUtilization > 80
                      ? "bg-warning"
                      : "bg-primary"
                  }`}
                  style={{ width: `${Math.min(100, summary.budgetUtilization)}%` }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts & Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend area chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Income vs Expense Trend</CardTitle>
            <CardDescription>
              Time-series tracking of your cash inflows and outflows
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80 pb-2">
            {trendData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                No transaction history to display.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="dateStr" tick={{ fontSize: 10 }} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "12px",
                      fontSize: "12px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    stroke="#10B981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorIncome)"
                    name="Income"
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    stroke="#EF4444"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorExpense)"
                    name="Expense"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* AI Insights Sidebar */}
        <Card className="flex flex-col h-full">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-500" />
              AI Insights Center
            </CardTitle>
            <CardDescription>Automated reviews of your financial pacing</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto space-y-3 px-6 pb-6 max-h-[320px] lg:max-h-none">
            {insights.map((insight) => (
              <div
                key={insight.id}
                className={`p-4 rounded-xl border flex items-start gap-3 text-xs leading-normal ${getInsightBg(
                  insight.type
                )}`}
              >
                {getInsightIcon(insight.icon)}
                <div>
                  <span className="font-bold block mb-0.5">{insight.title}</span>
                  <p className="opacity-90">{insight.message}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Pie Chart, Savings Goals, Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Breakdown Pie */}
        <Card>
          <CardHeader>
            <CardTitle>Expense Breakdown</CardTitle>
            <CardDescription>Where your money went this month</CardDescription>
          </CardHeader>
          <CardContent className="h-64 flex flex-col justify-center">
            {categoryData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                No expenses logged this month.
              </div>
            ) : (
              <div className="h-full flex flex-col justify-between">
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {categoryData.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: any) => `₹${Number(val).toFixed(2)}`}
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "12px",
                          fontSize: "12px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* Custom Legend for category breakdown */}
                <div className="flex flex-wrap gap-x-3 gap-y-1 justify-center text-[10px] text-muted-foreground font-semibold px-2">
                  {categoryData.slice(0, 4).map((entry: any, index: number) => (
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
                  {categoryData.length > 4 && <span>+ {categoryData.length - 4} more</span>}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Savings Goals */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle>Savings Goals</CardTitle>
              <CardDescription>Tracking your long-term ambitions</CardDescription>
            </div>
            <Link
              href="/savings"
              className="p-1.5 rounded-lg border border-border hover:bg-muted text-muted-foreground hover:text-foreground"
            >
              <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {goals.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                No savings goals. Add one in the Savings panel!
              </div>
            ) : (
              goals.map((goal) => (
                <div key={goal.id} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="flex items-center gap-1.5">
                      <Target className="h-4 w-4 text-indigo-500" />
                      {goal.name}
                    </span>
                    <span className="text-muted-foreground">
                      ₹{goal.currentAmount} / ₹{goal.targetAmount}
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, goal.progress * 100)}%` }}
                    ></div>
                  </div>
                  <p className="text-[10px] text-muted-foreground flex justify-between">
                    <span>{goal.forecastMessage}</span>
                    <span>Deadline: {new Date(goal.deadline).toLocaleDateString()}</span>
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent Transactions List */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Your latest billing actions</CardDescription>
            </div>
            <Link
              href="/expenses"
              className="text-xs text-primary font-semibold hover:underline"
            >
              View All
            </Link>
          </CardHeader>
          <CardContent className="space-y-3.5 max-h-[240px] overflow-y-auto pr-1">
            {recentTransactions.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                No transaction logs yet.
              </div>
            ) : (
              recentTransactions.slice(0, 4).map((tx: any) => {
                const isIncome = tx.type === "income";
                return (
                  <div key={tx.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                          isIncome ? "bg-emerald-500/10 text-primary" : "bg-red-500/10 text-destructive"
                        }`}
                      >
                        {isIncome ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold truncate max-w-[120px]">
                          {tx.notes || tx.categoryOrSource}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {tx.categoryOrSource} • {new Date(tx.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`font-bold ${isIncome ? "text-primary" : "text-destructive"}`}
                    >
                      {isIncome ? "+" : "-"}₹{tx.amount.toFixed(2)}
                    </span>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
