import mongoose from "mongoose"

export const dbConnect = async () => {
  mongoose.connect(process.env.DB_CONNECTION_STRING || '')
  return mongoose.connection
}
