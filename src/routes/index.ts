import type { Request, Response, Application } from "express"
import { expenseRoutes } from "../routes/expensesRoutes.ts"
import { categoryRoutes } from "../routes/categoryRoutes.ts"
import { userRoutes } from "../routes/userRoutes.ts"

export const routes = (app: Application) => {
  app.route("/").get((_request: Request, response: Response) =>
    response.status(200).send("Expense Tracker"))

  app.use('/api/v1/expenses', expenseRoutes)
  app.use('/api/v1/categories', categoryRoutes)
  app.use('/api/v1/users', userRoutes)
}
