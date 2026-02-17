import type { Request, Response } from "express"
import { Expense } from "../models/ExpenseModel.ts"
import { handleAsync } from "../utils/handleAsync.ts"

export const getAllExpenses = handleAsync(async (_request: Request, response: Response) => {
  const expensesList = await Expense.find({}).populate('category')
  response.status(200).json(expensesList)
})

export const getExpenseById = handleAsync(async (request: Request, response: Response) => {
  const id = request.params.id
  const expenseData = await Expense.findById(id).populate('category')
  response.status(200).json(expenseData)
})

export const createExpense = handleAsync(async (request: Request, response: Response) => {
  const newExpense = await Expense.create(request.body)
  response.status(201).json({
    message: "Expense created successfully!",
    data: newExpense,
  })
})

export const updateExpense = handleAsync(async (request: Request, response: Response) => {
  const id = request.params.id
  await Expense.findByIdAndUpdate(id, request.body)
  response.status(200).json({
    message: "Expense updated successfully!"
  })
})

export const deleteExpense = handleAsync(async (request: Request, response: Response) => {
  const id = request.params.id
  await Expense.findByIdAndDelete(id)
  response.status(200).json({
    message: "Expense deleted successfully!"
  })
})

export const getSummary = handleAsync(async (request: Request, response: Response) => {
  const { month } = request.query
  const aggregate: any[] = [];

  if (month) {
    const monthNum = Number(month)
    const year = new Date().getFullYear()
    const startDate = month && new Date(year, monthNum - 1, 1)
    const endDate = new Date(year, monthNum, 0, 23, 59, 59)

    aggregate.push({
      $match: {
        createdAt: { $gte: startDate, $lte: endDate }
      }
    })
  }

  aggregate.push({
    $group: {
      _id: null,
      totalAmount: { $sum: "$amount" }
    }
  })

  const expenseAggregate = await Expense.aggregate(aggregate)

  const total = expenseAggregate.length > 0 ? expenseAggregate[0].totalAmount : 0

  response.status(200).json({
    message: `All time summary: ${total}`
  })
})
