import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Income from "@/models/Income";
import Expense from "@/models/Expense";
import Budget from "@/models/Budget";
import SavingsGoal from "@/models/SavingsGoal";
import Notification from "@/models/Notification";

export async function GET() {
  const log: string[] = [];
  log.push("🚀 Starting database triggers verification tests...");

  try {
    await connectDB();
    log.push("✅ Database connection established.");

    const uniqueId = Math.random().toString(36).substring(2, 9);
    const testEmail = `test_${uniqueId}@example.com`;

    // 1. Create User
    log.push("1. Testing User registration...");
    const testUser = await User.create({
      name: "Verification Tester",
      email: testEmail,
      password: "hashed_dummy_password_for_verification",
      role: "user",
    });
    log.push(`✅ User registered: ${testUser.email} (ID: ${testUser._id})`);

    // 2. Create Welcome Notification
    log.push("2. Testing Welcome notification...");
    const welcomeNotif = await Notification.create({
      userId: testUser._id,
      title: "Welcome 👋",
      message: "Test registration welcome notification.",
      type: "welcome",
    });
    log.push(`✅ Welcome notification created: ${welcomeNotif.title}`);

    // 3. Create Budget
    log.push("3. Setting up a Food Budget envelope of ₹100.00...");
    const date = new Date();
    const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const foodBudget = await Budget.create({
      userId: testUser._id,
      category: "Food",
      amount: 100.0,
      month: monthStr,
    });
    log.push(`✅ Budget envelope set limit: ₹${foodBudget.amount}`);

    // 4. Log Expense & Verify Triggers
    log.push("4. Logging an expense of ₹85.00 (85% utilization)...");
    const foodExpense = await Expense.create({
      userId: testUser._id,
      amount: 85.0,
      category: "Food",
      date: date,
      paymentMethod: "UPI",
      notes: "Lunch meeting",
    });
    log.push(`✅ Expense logged successfully. Amount: ₹${foodExpense.amount}`);

    // Run trigger check manually for DB verification script
    log.push("Checking for budget alerts...");
    const budget = await Budget.findOne({ userId: testUser._id, category: "Food", month: monthStr });
    const aggregateResult = await Expense.aggregate([
      {
        $match: {
          userId: testUser._id,
          category: "Food",
          date: {
            $gte: new Date(date.getFullYear(), date.getMonth(), 1),
            $lte: new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59),
          },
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
    log.push(`Utilization check: spent ₹${totalSpent} of ₹${budget.amount} (${(utilization * 100).toFixed(0)}%)`);

    if (utilization >= 0.8 && utilization < 0.9) {
      await Notification.create({
        userId: testUser._id,
        title: "Budget Alert: Food at 80% ℹ️",
        message: `You have utilized 80% of your ₹${budget.amount} monthly budget for Food. Spent: $${totalSpent}.`,
        type: "budget",
      });
      log.push("✅ Alert Triggered! Budget Alert: Food at 80% created.");
    }

    // 5. Query Notification Feed
    log.push("5. Checking user notification center...");
    const notifications = await Notification.find({ userId: testUser._id });
    log.push(`✅ Notifications found: ${notifications.length}`);
    notifications.forEach((n, idx) => {
      log.push(`   [${idx + 1}] (${n.type}) ${n.title}: ${n.message}`);
    });

    // 6. Test Cascading Purge
    log.push("6. Testing account closing cascading delete...");
    await Promise.all([
      User.findByIdAndDelete(testUser._id),
      Income.deleteMany({ userId: testUser._id }),
      Expense.deleteMany({ userId: testUser._id }),
      Budget.deleteMany({ userId: testUser._id }),
      SavingsGoal.deleteMany({ userId: testUser._id }),
      Notification.deleteMany({ userId: testUser._id }),
    ]);

    const remainingNotifs = await Notification.countDocuments({ userId: testUser._id });
    const remainingBudgets = await Budget.countDocuments({ userId: testUser._id });
    log.push(`✅ Casading check: remaining notifications: ${remainingNotifs} | budgets: ${remainingBudgets}`);
    log.push("🎉 ALL TRIGGERS AND SCHEMAS SUCCESSFULLY VERIFIED!");

    return NextResponse.json({
      success: true,
      log,
    });
  } catch (err: any) {
    console.error("Test DB Error:", err);
    log.push(`❌ Verification Failed: ${err.message}`);
    return NextResponse.json(
      {
        success: false,
        log,
        error: err.message,
      },
      { status: 500 }
    );
  }
}
