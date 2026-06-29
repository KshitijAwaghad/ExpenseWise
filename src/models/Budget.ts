import mongoose, { Schema } from "mongoose";

const BudgetSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Food",
        "Transport",
        "Shopping",
        "Education",
        "Health",
        "Entertainment",
        "Bills",
        "Travel",
        "Others",
      ],
    },
    amount: {
      type: Number,
      required: [true, "Budget limit amount is required"],
      min: [0, "Budget limit must be a positive number"],
    },
    month: {
      type: String, // format "YYYY-MM", e.g., "2026-06"
      required: [true, "Month is required"],
    },
  },
  {
    timestamps: true,
  }
);

// A user can only set one budget per category for a given month
BudgetSchema.index({ userId: 1, category: 1, month: 1 }, { unique: true });

// Prevent compile error on hot reload
const Budget = mongoose.models.Budget || mongoose.model("Budget", BudgetSchema);

export default Budget;
