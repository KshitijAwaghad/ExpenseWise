import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Expense from "@/models/Expense";
import Budget from "@/models/Budget";
import Notification from "@/models/Notification";
import { getAuthUser } from "@/lib/auth";
import { z } from "zod";

const ExpenseSchema = z.object({
  amount: z.number().positive("Amount must be a positive number"),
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
  date: z.string().transform((val) => new Date(val)),
  paymentMethod: z.enum(["UPI", "Cash", "Debit Card", "Credit Card", "Net Banking"]),
  notes: z.string().optional().default(""),
  receiptUrl: z.string().optional().default(""),
});

export async function GET(request: Request) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const category = searchParams.get("category");
    const paymentMethod = searchParams.get("paymentMethod");
    const search = searchParams.get("search");
    const sortBy = searchParams.get("sortBy") || "date"; // 'date' or 'amount'
    const sortOrder = searchParams.get("sortOrder") === "asc" ? 1 : -1; // 1 = asc, -1 = desc

    await connectDB();

    const query: any = { userId: authUser.userId };

    if (category && category !== "All") {
      query.category = category;
    }

    if (paymentMethod && paymentMethod !== "All") {
      query.paymentMethod = paymentMethod;
    }

    if (search) {
      query.notes = { $regex: search, $options: "i" };
    }

    const skip = (page - 1) * limit;
    const sortParams: any = {};
    sortParams[sortBy] = sortOrder;

    const [expenses, totalCount] = await Promise.all([
      Expense.find(query).sort(sortParams).skip(skip).limit(limit),
      Expense.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      expenses,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit),
        totalCount,
      },
    });
  } catch (error: any) {
    console.error("GET Expenses Error:", error);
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

    const result = ExpenseSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const newExpense = await Expense.create({
      userId: authUser.userId,
      ...result.data,
    });

    // Run Budget Alerts trigger
    try {
      await checkAndCreateBudgetAlerts(
        authUser.userId,
        newExpense.category,
        newExpense.date
      );
    } catch (err) {
      console.error("Budget alert trigger error:", err);
    }

    return NextResponse.json({
      success: true,
      expense: newExpense,
    });
  } catch (error: any) {
    console.error("POST Expense Error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}

// Check budget utilization and trigger alert notifications
async function checkAndCreateBudgetAlerts(
  userId: string,
  category: string,
  date: Date
) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const monthStr = `${year}-${month}`; // YYYY-MM

  // Find if budget exists for this category
  const budget = await Budget.findOne({ userId, category, month: monthStr });
  if (!budget) return;

  const startOfMonth = new Date(year, date.getMonth(), 1);
  const endOfMonth = new Date(year, date.getMonth() + 1, 0, 23, 59, 59, 999);

  // Aggregate monthly spending for this category
  const aggregateResult = await Expense.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        category,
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

  const totalSpent = aggregateResult.length > 0 ? aggregateResult[0].total : 0;
  const utilization = totalSpent / budget.amount;

  let title = "";
  let message = "";

  if (utilization >= 1.0) {
    title = `Budget Exceeded: ${category} 🚨`;
    message = `You have spent ₹${totalSpent.toFixed(2)} of your $${budget.amount} monthly budget for ${category}.`;
  } else if (utilization >= 0.9) {
    title = `Budget Warning: ${category} at 90% ⚠️`;
    message = `You have utilized 90% of your ₹${budget.amount} monthly budget for ${category}. Current spent: $${totalSpent.toFixed(2)}.`;
  } else if (utilization >= 0.8) {
    title = `Budget Alert: ${category} at 80% ℹ️`;
    message = `You have utilized 80% of your ₹${budget.amount} monthly budget for ${category}. Current spent: $${totalSpent.toFixed(2)}.`;
  }

  if (title) {
    // Avoid duplicate notifications with same title in the past 24 hours
    const duplicate = await Notification.findOne({
      userId,
      title,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    });

    if (!duplicate) {
      await Notification.create({
        userId,
        title,
        message,
        type: "budget",
      });
    }
  }
}
