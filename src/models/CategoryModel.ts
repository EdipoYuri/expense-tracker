import mongoose from "mongoose"

const categorySchema = new mongoose.Schema({
  id: { type: mongoose.Schema.Types.ObjectId },
  description: { type: String, required: true, unique: true },
  color: { type: String, default: "#000000" },
  icon: { type: String },
  isDefault: { type: Boolean, default: false },
  // user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { versionKey: false, timestamp: true })

export const Category = mongoose.model("Category", categorySchema)
