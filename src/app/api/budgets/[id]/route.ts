import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Budget from "@/models/Budget";
import { getAuthUser } from "@/lib/auth";
import { z } from "zod";

const UpdateBudgetSchema = z.object({
  amount: z.number().positive("Budget limit must be a positive number"),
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
    const result = UpdateBudgetSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const updatedBudget = await Budget.findOneAndUpdate(
      { _id: id, userId: authUser.userId },
      { $set: { amount: result.data.amount } },
      { new: true }
    );

    if (!updatedBudget) {
      return NextResponse.json(
        { error: "Budget not found or unauthorized" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      budget: updatedBudget,
    });
  } catch (error: any) {
    console.error("PUT Budget Error:", error);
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

    const deletedBudget = await Budget.findOneAndDelete({
      _id: id,
      userId: authUser.userId,
    });

    if (!deletedBudget) {
      return NextResponse.json(
        { error: "Budget not found or unauthorized" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Budget deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE Budget Error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
