import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Income from "@/models/Income";
import Expense from "@/models/Expense";
import Budget from "@/models/Budget";
import { getAuthUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") || "30d"; // "7d", "30d", "12m", "thisMonth"

    await connectDB();
    const userIdObj = new mongoose.Types.ObjectId(authUser.userId);

    const now = new Date();
    let startDate = new Date();
    let isMonthlyGroup = false;

    if (range === "7d") {
      startDate.setDate(now.getDate() - 7);
    } else if (range === "30d") {
      startDate.setDate(now.getDate() - 30);
    } else if (range === "thisMonth") {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (range === "12m") {
      startDate.setFullYear(now.getFullYear() - 1);
      isMonthlyGroup = true;
    }

    // 1. Fetch Income & Expense totals in range
    const incomeData = await Income.find({
      userId: authUser.userId,
      date: { $gte: startDate, $lte: now },
    });

    const expenseData = await Expense.find({
      userId: authUser.userId,
      date: { $gte: startDate, $lte: now },
    });

    // 2. Compute Summary Metrics
    const totalIncome = incomeData.reduce((sum, item) => sum + item.amount, 0);
    const totalExpenses = expenseData.reduce((sum, item) => sum + item.amount, 0);
    const currentBalance = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

    // 3. Category Breakdown (Expenses)
    const categoryMap: Record<string, number> = {};
    expenseData.forEach((exp) => {
      categoryMap[exp.category] = (categoryMap[exp.category] || 0) + exp.amount;
    });
    const categoryBreakdown = Object.entries(categoryMap).map(([category, value]) => ({
      category,
      value,
      percentage: totalExpenses > 0 ? (value / totalExpenses) * 100 : 0,
    })).sort((a, b) => b.value - a.value);

    // 4. Payment Method Breakdown (Expenses)
    const paymentMap: Record<string, number> = {};
    expenseData.forEach((exp) => {
      paymentMap[exp.paymentMethod] = (paymentMap[exp.paymentMethod] || 0) + exp.amount;
    });
    const paymentMethodBreakdown = Object.entries(paymentMap).map(([method, value]) => ({
      method,
      value,
    }));

    // 5. Budget Utilization
    const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const budgets = await Budget.find({ userId: authUser.userId, month: currentMonthStr });
    const totalBudgetLimit = budgets.reduce((sum, b) => sum + b.amount, 0);

    // Compute month-to-date spent (all categories under budget)
    const mtdStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const mtdExpenses = await Expense.find({
      userId: authUser.userId,
      date: { $gte: mtdStart, $lte: now },
    });
    const mtdSpent = mtdExpenses.reduce((sum, item) => sum + item.amount, 0);
    const budgetUtilization = totalBudgetLimit > 0 ? (mtdSpent / totalBudgetLimit) * 100 : 0;

    // 6. Trend Analysis (Daily or Monthly grouping)
    const trendMap: Record<string, { dateStr: string; income: number; expense: number }> = {};

    if (isMonthlyGroup) {
      // Group by Month (YYYY-MM)
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        const label = d.toLocaleString("default", { month: "short", year: "2-digit" });
        trendMap[key] = { dateStr: label, income: 0, expense: 0 };
      }

      incomeData.forEach((inc) => {
        const key = `${inc.date.getFullYear()}-${String(inc.date.getMonth() + 1).padStart(2, "0")}`;
        if (trendMap[key]) trendMap[key].income += inc.amount;
      });

      expenseData.forEach((exp) => {
        const key = `${exp.date.getFullYear()}-${String(exp.date.getMonth() + 1).padStart(2, "0")}`;
        if (trendMap[key]) trendMap[key].expense += exp.amount;
      });
    } else {
      // Group by Date (YYYY-MM-DD)
      const dayDiff = range === "7d" ? 7 : range === "thisMonth" ? now.getDate() : 30;
      for (let i = dayDiff - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        const key = d.toISOString().substring(0, 10);
        const label = d.toLocaleDateString("default", { month: "short", day: "numeric" });
        trendMap[key] = { dateStr: label, income: 0, expense: 0 };
      }

      incomeData.forEach((inc) => {
        const key = inc.date.toISOString().substring(0, 10);
        if (trendMap[key]) trendMap[key].income += inc.amount;
      });

      expenseData.forEach((exp) => {
        const key = exp.date.toISOString().substring(0, 10);
        if (trendMap[key]) trendMap[key].expense += exp.amount;
      });
    }

    const trend = Object.values(trendMap);

    // 7. Recent Transactions (merged and sorted)
    const formattedIncomes = incomeData.map((inc) => ({
      id: inc._id,
      type: "income" as const,
      amount: inc.amount,
      categoryOrSource: inc.source,
      date: inc.date,
      notes: inc.notes,
    }));

    const formattedExpenses = expenseData.map((exp) => ({
      id: exp._id,
      type: "expense" as const,
      amount: exp.amount,
      categoryOrSource: exp.category,
      date: exp.date,
      notes: exp.notes,
      paymentMethod: exp.paymentMethod,
      receiptUrl: exp.receiptUrl,
    }));

    const recentTransactions = [...formattedIncomes, ...formattedExpenses]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10); // Limit to top 10 recent transactions

    return NextResponse.json({
      success: true,
      summary: {
        totalIncome,
        totalExpenses,
        currentBalance,
        savingsRate,
        budgetUtilization,
        totalBudgetLimit,
        mtdSpent,
      },
      trend,
      categoryBreakdown,
      paymentMethodBreakdown,
      recentTransactions,
    });
  } catch (error: any) {
    console.error("GET Reports Error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
