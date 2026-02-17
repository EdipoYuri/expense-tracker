import type { Request, Response } from "express"
import { Category } from "../models/CategoryModel.ts"
import { handleAsync } from "../utils/handleAsync.ts"

export const getCategories = handleAsync(async (_request: Request, response: Response) => {
  const categoriesList = await Category.find({})
  response.status(200).json(categoriesList)
})

export const getCategoryById = handleAsync(async (request: Request, response: Response) => {
  const id = request.params.id
  const categoryData = await Category.findById(id)
  response.status(200).json(categoryData)
})

export const createCategory = handleAsync(async (request: Request, response: Response) => {
  const newCategory = await Category.create(request.body)
  response.status(201).json({
    message: "Category created successfully!",
    data: newCategory,
  })
})

export const updateCategory = handleAsync(async (request: Request, response: Response) => {
  const id = request.params.id
  await Category.findByIdAndUpdate(id, request.body)
  response.status(200).json({
    message: "Category updated successfully!"
  })
})

export const deleteCategory = handleAsync(async (request: Request, response: Response) => {
  const id = request.params.id
  await Category.findByIdAndDelete(id)
  response.status(200).json({
    message: "Category deleted successfully!"
  })
})
