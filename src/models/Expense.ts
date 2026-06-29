import mongoose, { Schema } from "mongoose";

const ExpenseSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0, "Amount must be a positive number"],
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
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
    },
    paymentMethod: {
      type: String,
      required: [true, "Payment method is required"],
      enum: ["UPI", "Cash", "Debit Card", "Credit Card", "Net Banking"],
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    receiptUrl: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent compile error on hot reload
const Expense = mongoose.models.Expense || mongoose.model("Expense", ExpenseSchema);

export default Expense;
