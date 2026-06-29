import mongoose, { Schema } from "mongoose";

const SavingsGoalSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Goal name is required"],
      trim: true,
    },
    targetAmount: {
      type: Number,
      required: [true, "Target amount is required"],
      min: [0, "Target amount must be a positive number"],
    },
    currentAmount: {
      type: Number,
      default: 0,
      min: [0, "Current saved amount must be a positive number"],
    },
    deadline: {
      type: Date,
      required: [true, "Deadline is required"],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent compile error on hot reload
const SavingsGoal =
  mongoose.models.SavingsGoal || mongoose.model("SavingsGoal", SavingsGoalSchema);

export default SavingsGoal;
