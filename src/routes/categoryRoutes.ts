import express from "express"
import * as CategoryController from "../controllers/categoryController.ts"
import { protect } from "../controllers/authController.ts"

export const categoryRoutes = express.Router()

categoryRoutes
  .route('/')
  .get(protect, CategoryController.getCategories)
  .post(protect, CategoryController.createCategory)

categoryRoutes
  .route('/:id')
  .get(protect, CategoryController.getCategoryById)
  .put(protect, CategoryController.updateCategory)
  .delete(protect, CategoryController.deleteCategory)