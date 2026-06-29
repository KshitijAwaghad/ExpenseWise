import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Income from "@/models/Income";
import Expense from "@/models/Expense";
import Budget from "@/models/Budget";
import SavingsGoal from "@/models/SavingsGoal";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const userIdObj = new mongoose.Types.ObjectId(authUser.userId);

    const now = new Date();
    
    // Month definitions
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();
    const currentMonthStr = `${curYear}-${String(curMonth + 1).padStart(2, "0")}`;

    const prevYear = curMonth === 0 ? curYear - 1 : curYear;
    const prevMonth = curMonth === 0 ? 11 : curMonth - 1;
    const prevMonthStr = `${prevYear}-${String(prevMonth + 1).padStart(2, "0")}`;

    const curMonthStart = new Date(curYear, curMonth, 1);
    const curMonthEnd = new Date(curYear, curMonth + 1, 0, 23, 59, 59, 999);

    const prevMonthStart = new Date(prevYear, prevMonth, 1);
    const prevMonthEnd = new Date(prevYear, prevMonth + 1, 0, 23, 59, 59, 999);

    // 1. Gather all raw financial statistics
    const [
      curExpenses,
      prevExpenses,
      curIncomes,
      prevIncomes,
      budgets,
      goals
    ] = await Promise.all([
      Expense.find({ userId: authUser.userId, date: { $gte: curMonthStart, $lte: curMonthEnd } }),
      Expense.find({ userId: authUser.userId, date: { $gte: prevMonthStart, $lte: prevMonthEnd } }),
      Income.find({ userId: authUser.userId, date: { $gte: curMonthStart, $lte: curMonthEnd } }),
      Income.find({ userId: authUser.userId, date: { $gte: prevMonthStart, $lte: prevMonthEnd } }),
      Budget.find({ userId: authUser.userId, month: currentMonthStr }),
      SavingsGoal.find({ userId: authUser.userId })
    ]);

    const insights = [];

    // Helper: Sum arrays
    const sum = (arr: any[]) => arr.reduce((acc, item) => acc + item.amount, 0);

    const curExpensesTotal = sum(curExpenses);
    const prevExpensesTotal = sum(prevExpenses);
    const curIncomeTotal = sum(curIncomes);
    const prevIncomeTotal = sum(prevIncomes);

    // Rule 1: Savings Rate MoM Comparison
    const curSavingsRate = curIncomeTotal > 0 ? ((curIncomeTotal - curExpensesTotal) / curIncomeTotal) * 100 : 0;
    const prevSavingsRate = prevIncomeTotal > 0 ? ((prevIncomeTotal - prevExpensesTotal) / prevIncomeTotal) * 100 : 0;
    const savingsRateChange = curSavingsRate - prevSavingsRate;

    if (savingsRateChange > 2) {
      insights.push({
        id: "savings_rate_up",
        type: "success",
        title: "Savings Rate Improved! 📈",
        message: `Your savings rate improved by ${savingsRateChange.toFixed(0)}% MoM. You are currently saving ${curSavingsRate.toFixed(0)}% of your income.`,
        change: `+${savingsRateChange.toFixed(0)}%`,
        icon: "TrendingUp",
      });
    } else if (savingsRateChange < -5 && curSavingsRate < 10) {
      insights.push({
        id: "savings_rate_down",
        type: "warning",
        title: "Savings Rate Alert ⚠️",
        message: `Your savings rate dropped by ${Math.abs(savingsRateChange).toFixed(0)}% MoM. Try to trim non-essential categories to rebuild safety buffers.`,
        change: `${savingsRateChange.toFixed(0)}%`,
        icon: "TrendingDown",
      });
    }

    // Rule 2: Food Expense MoM Change
    const getCategoryTotal = (expensesList: any[], cat: string) => 
      expensesList.filter(e => e.category === cat).reduce((acc, e) => acc + e.amount, 0);

    const curFood = getCategoryTotal(curExpenses, "Food");
    const prevFood = getCategoryTotal(prevExpenses, "Food");
    if (prevFood > 100) {
      const foodChange = ((curFood - prevFood) / prevFood) * 100;
      if (foodChange >= 15) {
        insights.push({
          id: "food_increase",
          type: "warning",
          title: "Food Spending Spike 🍕",
          message: `Food expenses increased by ${foodChange.toFixed(0)}% this month compared to last month. Consider meal prepping to curb costs.`,
          change: `+${foodChange.toFixed(0)}%`,
          icon: "AlertTriangle",
        });
      } else if (foodChange <= -10) {
        insights.push({
          id: "food_decrease",
          type: "success",
          title: "Food Expenses Down! 🎉",
          message: `Awesome! Your food spending decreased by ${Math.abs(foodChange).toFixed(0)}% MoM. Keep up the disciplined budgeting.`,
          change: `${foodChange.toFixed(0)}%`,
          icon: "TrendingDown",
        });
      }
    }

    // Rule 3: Transport Expense MoM Change
    const curTransport = getCategoryTotal(curExpenses, "Transport");
    const prevTransport = getCategoryTotal(prevExpenses, "Transport");
    if (prevTransport > 50) {
      const transportChange = ((curTransport - prevTransport) / prevTransport) * 100;
      if (transportChange <= -10) {
        insights.push({
          id: "transport_decrease",
          type: "success",
          title: "Transport Costs Down 🚗",
          message: `Transport costs decreased by ${Math.abs(transportChange).toFixed(0)}% this month. Great job saving on commutes!`,
          change: `${transportChange.toFixed(0)}%`,
          icon: "TrendingDown",
        });
      }
    }

    // Rule 4: Budget Pacing (Projected Exceeded)
    const daysInMonth = new Date(curYear, curMonth + 1, 0).getDate();
    const dayOfOfMonth = now.getDate();
    const monthPercentagePassed = dayOfOfMonth / daysInMonth;

    budgets.forEach((budget) => {
      const spent = getCategoryTotal(curExpenses, budget.category);
      const utilization = spent / budget.amount;

      if (utilization >= 1.0) {
        insights.push({
          id: `budget_exceeded_${budget.category}`,
          type: "error",
          title: `${budget.category} Budget Exceeded! 🚨`,
          message: `You have spent ₹${spent.toFixed(2)} of your $${budget.amount} budget for ${budget.category}. Limit spending here until next month.`,
          change: `${(utilization * 100).toFixed(0)}%`,
          icon: "AlertCircle",
        });
      } else if (utilization > 0.8) {
        insights.push({
          id: `budget_warning_${budget.category}`,
          type: "warning",
          title: `${budget.category} Budget Alert ⚠️`,
          message: `You have utilized ${(utilization * 100).toFixed(0)}% of your $${budget.amount} budget for ${budget.category}. You have $${(budget.amount - spent).toFixed(2)} remaining.`,
          change: `${(utilization * 100).toFixed(0)}%`,
          icon: "AlertTriangle",
        });
      } else if (utilization > monthPercentagePassed + 0.15 && spent > 100) {
        // Spending too fast for the month duration
        insights.push({
          id: `budget_pacing_${budget.category}`,
          type: "info",
          title: `${budget.category} Pacing Warning ⚡`,
          message: `You are likely to exceed your ${budget.category} budget. You've spent ${(utilization * 100).toFixed(0)}% of the budget but only ${(monthPercentagePassed * 100).toFixed(0)}% of the month has passed.`,
          change: "Pace Warning",
          icon: "Clock",
        });
      }
    });

    // Rule 5: Savings Goal Progress
    goals.forEach((goal) => {
      const remaining = goal.targetAmount - goal.currentAmount;
      const progress = goal.currentAmount / goal.targetAmount;
      if (progress >= 0.75 && progress < 1.0) {
        insights.push({
          id: `goal_close_${goal.name}`,
          type: "success",
          title: `Goal Within Reach! 🌟`,
          message: `You are ${(progress * 100).toFixed(0)}% of the way to achieving your "${goal.name}" goal! Just $${remaining.toFixed(2)} left.`,
          change: `${(progress * 100).toFixed(0)}%`,
          icon: "Award",
        });
      }
    });

    // Fallback: If no insights were triggered, provide general health insights
    if (insights.length === 0) {
      insights.push({
        id: "general_health",
        type: "info",
        title: "Financial Health Stable 👍",
        message: "Your spending pacing is within standard margins and your budgets are on track. Maintain this momentum to achieve your savings goals.",
        change: "Stable",
        icon: "CheckCircle",
      });
    }

    return NextResponse.json({
      success: true,
      insights,
    });
  } catch (error: any) {
    console.error("GET AI Insights Error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
