import express from "express"
import * as ExpenseController from "../controllers/expenseController.ts"
import { protect } from "../controllers/authController.ts"

export const expenseRoutes = express.Router()

expenseRoutes.get("/summary", ExpenseController.getSummary)

expenseRoutes
  .route('/')
  .get(protect, ExpenseController.getAllExpenses)
  .post(protect, ExpenseController.createExpense)

expenseRoutes
  .route('/:id')
  .get(protect, ExpenseController.getExpenseById)
  .put(protect, ExpenseController.updateExpense)
  .delete(protect, ExpenseController.deleteExpense)
