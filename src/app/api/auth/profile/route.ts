import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Income from "@/models/Income";
import Expense from "@/models/Expense";
import Budget from "@/models/Budget";
import SavingsGoal from "@/models/SavingsGoal";
import Notification from "@/models/Notification";
import { getAuthUser } from "@/lib/auth";
import bcrypt from "bcryptjs";

// PUT: Update Profile details
export async function PUT(request: Request) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, email, avatar } = body;

    if (!name || !email) {
      return NextResponse.json({ error: "Name and Email are required" }, { status: 400 });
    }

    await connectDB();

    // Check if email is taken by another user
    const emailTaken = await User.findOne({ email, _id: { $ne: authUser.userId } });
    if (emailTaken) {
      return NextResponse.json({ error: "Email is already in use" }, { status: 400 });
    }

    const updatedUser = await User.findByIdAndUpdate(
      authUser.userId,
      { $set: { name, email, avatar } },
      { new: true }
    ).select("-password");

    return NextResponse.json({
      success: true,
      user: updatedUser,
    });
  } catch (error: any) {
    console.error("PUT Profile Error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

// POST: Change Password
export async function POST(request: Request) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { currentPassword, newPassword } = body;

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Current and New passwords are required" },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findById(authUser.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return NextResponse.json({ error: "Incorrect current password" }, { status: 400 });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedNewPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedNewPassword;
    await user.save();

    return NextResponse.json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error: any) {
    console.error("POST Password Change Error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

// DELETE: Close personal account
export async function DELETE() {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    // Cascading deletion
    await Promise.all([
      User.findByIdAndDelete(authUser.userId),
      Income.deleteMany({ userId: authUser.userId }),
      Expense.deleteMany({ userId: authUser.userId }),
      Budget.deleteMany({ userId: authUser.userId }),
      SavingsGoal.deleteMany({ userId: authUser.userId }),
      Notification.deleteMany({ userId: authUser.userId }),
    ]);

    const response = NextResponse.json({
      success: true,
      message: "Your account and all related financial data have been permanently deleted.",
    });

    // Clear cookies
    response.cookies.set("auth_token", "", { expires: new Date(0), path: "/" });

    return response;
  } catch (error: any) {
    console.error("DELETE Personal Account Error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
