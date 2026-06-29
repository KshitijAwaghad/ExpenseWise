import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import SavingsGoal from "@/models/SavingsGoal";
import Notification from "@/models/Notification";
import { getAuthUser } from "@/lib/auth";
import { z } from "zod";

const UpdateGoalSchema = z.object({
  name: z.string().trim().min(1, "Goal name is required").optional(),
  targetAmount: z
    .number()
    .positive("Target amount must be a positive number")
    .optional(),
  currentAmount: z
    .number()
    .nonnegative("Current amount cannot be negative")
    .optional(),
  deadline: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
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
    const result = UpdateGoalSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    // Fetch original goal to see if it was already completed
    const originalGoal = await SavingsGoal.findOne({ _id: id, userId: authUser.userId });
    if (!originalGoal) {
      return NextResponse.json(
        { error: "Savings goal not found or unauthorized" },
        { status: 404 }
      );
    }

    const updatedGoal = await SavingsGoal.findOneAndUpdate(
      { _id: id, userId: authUser.userId },
      { $set: result.data },
      { new: true }
    );

    // If goal is newly completed, send a notification
    const wasCompleted = originalGoal.currentAmount >= originalGoal.targetAmount;
    const isNowCompleted = updatedGoal.currentAmount >= updatedGoal.targetAmount;

    if (!wasCompleted && isNowCompleted) {
      await Notification.create({
        userId: authUser.userId,
        title: "Savings Goal Achieved! 🏆",
        message: `Congratulations! You have reached your goal of ₹${updatedGoal.targetAmount.toFixed(
          2
        )} for "${updatedGoal.name}".`,
        type: "goal",
      });
    }

    return NextResponse.json({
      success: true,
      goal: updatedGoal,
    });
  } catch (error: any) {
    console.error("PUT Savings Goal Error:", error);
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

    const deletedGoal = await SavingsGoal.findOneAndDelete({
      _id: id,
      userId: authUser.userId,
    });

    if (!deletedGoal) {
      return NextResponse.json(
        { error: "Savings goal not found or unauthorized" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Savings goal deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE Savings Goal Error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
