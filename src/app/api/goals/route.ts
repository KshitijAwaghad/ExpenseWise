import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import SavingsGoal from "@/models/SavingsGoal";
import Income from "@/models/Income";
import Expense from "@/models/Expense";
import Notification from "@/models/Notification";
import { getAuthUser } from "@/lib/auth";
import { z } from "zod";

const GoalSchema = z.object({
  name: z.string().trim().min(1, "Goal name is required"),
  targetAmount: z.number().positive("Target amount must be a positive number"),
  currentAmount: z.number().nonnegative("Current amount cannot be negative").default(0),
  deadline: z.string().transform((val) => new Date(val)),
});

export async function GET(request: Request) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    // Find all goals
    const goals = await SavingsGoal.find({ userId: authUser.userId }).sort({
      deadline: 1,
    });

    // Calculate user's monthly savings rate to forecast completion
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    // Get current month income
    const incomeAgg = await Income.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(authUser.userId),
          date: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const monthlyIncome = incomeAgg.length > 0 ? incomeAgg[0].total : 0;

    // Get current month expenses
    const expenseAgg = await Expense.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(authUser.userId),
          date: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const monthlyExpenses = expenseAgg.length > 0 ? expenseAgg[0].total : 0;

    // Savings rate = Income - Expenses
    const currentMonthlySavings = Math.max(0, monthlyIncome - monthlyExpenses);

    const goalsWithForecasts = goals.map((goal) => {
      const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
      const progress = goal.targetAmount > 0 ? goal.currentAmount / goal.targetAmount : 0;

      let forecastMessage = "No savings active";
      let forecastDate: Date | null = null;

      if (remaining === 0) {
        forecastMessage = "Goal Completed! 🎉";
      } else if (currentMonthlySavings > 0) {
        const monthsNeeded = remaining / currentMonthlySavings;
        const forecastDateObj = new Date();
        forecastDateObj.setMonth(forecastDateObj.getMonth() + Math.ceil(monthsNeeded));
        forecastDate = forecastDateObj;
        
        // Format forecast date
        const monthNames = [
          "Jan", "Feb", "Mar", "Apr", "May", "Jun",
          "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ];
        forecastMessage = `Est. completion: ${
          monthNames[forecastDateObj.getMonth()]
        } ${forecastDateObj.getFullYear()}`;
      } else {
        forecastMessage = "Undetermined (saving rate is ₹0 or negative)";
      }

      return {
        id: goal._id,
        name: goal.name,
        targetAmount: goal.targetAmount,
        currentAmount: goal.currentAmount,
        deadline: goal.deadline,
        progress,
        remaining,
        forecastMessage,
        forecastDate,
      };
    });

    return NextResponse.json({
      success: true,
      goals: goalsWithForecasts,
      monthlySavingsRate: currentMonthlySavings,
    });
  } catch (error: any) {
    console.error("GET Savings Goals Error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = await request.json();

    const result = GoalSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const newGoal = await SavingsGoal.create({
      userId: authUser.userId,
      ...result.data,
    });

    // Check if goal is already completed, create a notification
    if (newGoal.currentAmount >= newGoal.targetAmount) {
      await Notification.create({
        userId: authUser.userId,
        title: "Savings Goal Achieved! 🏆",
        message: `Congratulations! You have reached your goal of ₹${newGoal.targetAmount.toFixed(
          2
        )} for "${newGoal.name}".`,
        type: "goal",
      });
    }

    return NextResponse.json({
      success: true,
      goal: newGoal,
    });
  } catch (error: any) {
    console.error("POST Savings Goal Error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
