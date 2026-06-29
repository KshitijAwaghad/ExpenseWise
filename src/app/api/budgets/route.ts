import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Budget from "@/models/Budget";
import Expense from "@/models/Expense";
import { getAuthUser } from "@/lib/auth";
import { z } from "zod";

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
  amount: z.number().positive("Budget limit must be a positive number"),
  month: z.string().regex(/^\d{4}-\d{2}$/, "Month must be in YYYY-MM format"),
});

export async function GET(request: Request) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const date = new Date();
    const currentMonthStr = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}`;
    const month = searchParams.get("month") || currentMonthStr;

    await connectDB();

    // Find all budgets for this user and month
    const budgets = await Budget.find({ userId: authUser.userId, month });

    // For each budget, calculate current month spending
    const [year, monthNum] = month.split("-").map(Number);
    const startOfMonth = new Date(year, monthNum - 1, 1);
    const endOfMonth = new Date(year, monthNum, 0, 23, 59, 59, 999);

    const budgetsWithSpending = await Promise.all(
      budgets.map(async (budget) => {
        const aggregateResult = await Expense.aggregate([
          {
            $match: {
              userId: new mongoose.Types.ObjectId(authUser.userId),
              category: budget.category,
              date: { $gte: startOfMonth, $lte: endOfMonth },
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$amount" },
            },
          },
        ]);

        const spent = aggregateResult.length > 0 ? aggregateResult[0].total : 0;
        return {
          id: budget._id,
          category: budget.category,
          amount: budget.amount,
          month: budget.month,
          spent,
          remaining: Math.max(0, budget.amount - spent),
          utilization: budget.amount > 0 ? spent / budget.amount : 0,
        };
      })
    );

    return NextResponse.json({
      success: true,
      budgets: budgetsWithSpending,
    });
  } catch (error: any) {
    console.error("GET Budgets Error:", error);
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

    const result = BudgetSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { category, amount, month } = result.data;

    // Use upsert to create or update a budget limit
    const budget = await Budget.findOneAndUpdate(
      { userId: authUser.userId, category, month },
      { $set: { amount } },
      { new: true, upsert: true }
    );

    return NextResponse.json({
      success: true,
      budget,
    });
  } catch (error: any) {
    console.error("POST Budget Error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
