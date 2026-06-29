import mongoose, { Schema } from "mongoose";

const IncomeSchema = new Schema(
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
    source: {
      type: String,
      required: [true, "Source is required"],
      enum: ["Salary", "Freelancing", "Investments", "Scholarship", "Other"],
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent compile error on hot reload
const Income = mongoose.models.Income || mongoose.model("Income", IncomeSchema);

export default Income;
