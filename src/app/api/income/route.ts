import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Income from "@/models/Income";
import { getAuthUser } from "@/lib/auth";
import { z } from "zod";

// Zod schema for validation
const IncomeSchema = z.object({
  amount: z.number().positive("Amount must be a positive number"),
  source: z.enum(["Salary", "Freelancing", "Investments", "Scholarship", "Other"]),
  date: z.string().transform((val) => new Date(val)),
  notes: z.string().optional().default(""),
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
    const source = searchParams.get("source");
    const search = searchParams.get("search");

    await connectDB();

    const query: any = { userId: authUser.userId };

    if (source && source !== "All") {
      query.source = source;
    }

    if (search) {
      query.notes = { $regex: search, $options: "i" };
    }

    const skip = (page - 1) * limit;

    const [incomes, totalCount] = await Promise.all([
      Income.find(query).sort({ date: -1 }).skip(skip).limit(limit),
      Income.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      incomes,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit),
        totalCount,
      },
    });
  } catch (error: any) {
    console.error("GET Income Error:", error);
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

    const result = IncomeSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const newIncome = await Income.create({
      userId: authUser.userId,
      ...result.data,
    });

    return NextResponse.json({
      success: true,
      income: newIncome,
    });
  } catch (error: any) {
    console.error("POST Income Error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
