import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Income from "@/models/Income";
import { getAuthUser } from "@/lib/auth";
import { z } from "zod";

const UpdateIncomeSchema = z.object({
  amount: z.number().positive("Amount must be a positive number").optional(),
  source: z
    .enum(["Salary", "Freelancing", "Investments", "Scholarship", "Other"])
    .optional(),
  date: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  notes: z.string().optional(),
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
    const result = UpdateIncomeSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    // Find and update the income only if it belongs to the user
    const updatedIncome = await Income.findOneAndUpdate(
      { _id: id, userId: authUser.userId },
      { $set: result.data },
      { new: true }
    );

    if (!updatedIncome) {
      return NextResponse.json(
        { error: "Income record not found or unauthorized" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      income: updatedIncome,
    });
  } catch (error: any) {
    console.error("PUT Income Error:", error);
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

    const deletedIncome = await Income.findOneAndDelete({
      _id: id,
      userId: authUser.userId,
    });

    if (!deletedIncome) {
      return NextResponse.json(
        { error: "Income record not found or unauthorized" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Income record deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE Income Error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
