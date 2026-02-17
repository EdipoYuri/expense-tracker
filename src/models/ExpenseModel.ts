import mongoose from "mongoose"

const expenseSchema = new mongoose.Schema({
  id: { type: mongoose.Schema.Types.ObjectId },
  name: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
}, { versionKey: false, timestamps: true })

export const Expense = mongoose.model("Expense", expenseSchema)
