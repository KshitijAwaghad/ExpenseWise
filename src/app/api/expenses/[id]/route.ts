import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Expense from "@/models/Expense";
import Budget from "@/models/Budget";
import Notification from "@/models/Notification";
import { getAuthUser } from "@/lib/auth";
import { z } from "zod";

const UpdateExpenseSchema = z.object({
  amount: z.number().positive("Amount must be a positive number").optional(),
  category: z
    .enum([
      "Food",
      "Transport",
      "Shopping",
      "Education",
      "Health",
      "Entertainment",
      "Bills",
      "Travel",
      "Others",
    ])
    .optional(),
  date: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  paymentMethod: z
    .enum(["UPI", "Cash", "Debit Card", "Credit Card", "Net Banking"])
    .optional(),
  notes: z.string().optional(),
  receiptUrl: z.string().optional(),
});

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();

    const body = await request.json();
    const result = UpdateExpenseSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const updatedExpense = await Expense.findOneAndUpdate(
      { _id: id, userId: authUser.userId },
      { $set: result.data },
      { new: true }
    );

    if (!updatedExpense) {
      return NextResponse.json(
        { error: "Expense record not found or unauthorized" },
        { status: 404 }
      );
    }

    // Run Budget Alerts trigger on updated category/amount
    try {
      await checkAndCreateBudgetAlerts(
        authUser.userId,
        updatedExpense.category,
        updatedExpense.date
      );
    } catch (err) {
      console.error("Budget alert trigger error:", err);
    }

    return NextResponse.json({
      success: true,
      expense: updatedExpense,
    });
  } catch (error: any) {
    console.error("PUT Expense Error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();

    const deletedExpense = await Expense.findOneAndDelete({
      _id: id,
      userId: authUser.userId,
    });

    if (!deletedExpense) {
      return NextResponse.json(
        { error: "Expense record not found or unauthorized" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Expense record deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE Expense Error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

// Check budget utilization helper (same logic)
async function checkAndCreateBudgetAlerts(
  userId: string,
  category: string,
  date: Date
) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const monthStr = `${year}-${month}`;

  const budget = await Budget.findOne({ userId, category, month: monthStr });
  if (!budget) return;

  const startOfMonth = new Date(year, date.getMonth(), 1);
  const endOfMonth = new Date(year, date.getMonth() + 1, 0, 23, 59, 59, 999);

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
