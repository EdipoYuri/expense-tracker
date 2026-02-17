import type { Request, Response } from "express"
import { handleAsync } from "../utils/handleAsync.ts"
import { User } from "../models/UserModel.ts"
import { AppError } from "../utils/appError.ts"

const filterObj = (obj: Record<string, any>, ...allowedFields: string[]) => {
  const newObj: Record<string, any> = {}
  Object.keys(obj).forEach(el => {
    if (allowedFields.includes(el)) newObj[el] = obj[el]
  })
  return newObj
}

export const updateUser = handleAsync(async (request: Request, response: Response) => {
  if (request.body.password || request.body.confirmPassword) {
    return new AppError(
      'This route does not accept password updates. Please use /update-password',
      400
    )
  }

  const filteredBody = filterObj(request.body, 'name', 'email')

  const updatedUser = await User.findByIdAndUpdate(
    request.user.id, filteredBody, {
    new: true,
    runValidators: true
  })

  response.status(200).json({
    status: 'success',
    data: updatedUser
  })
})

export const deleteUser = handleAsync(async (request: Request, response: Response) => {
  await User.findByIdAndUpdate(
    request.user.id,
    { active: false },
  )

  response.status(204).json({
    status: 'success',
    data: null
  })
})

export const getAllUsers = handleAsync(async (_request: Request, response: Response) => {
  const users = await User.find()
  response.status(200).json({
    status: 'success',
    results: users.length,
    data: users
  })
})

// export const getUser = handleAsync(async (request: Request, response: Response) => {
//   response.status(500).json({
//     status: 'error',
//     message: 'This route is not yet defined!'
//   })
// })

// export const createUser = handleAsync(async (request: Request, response: Response) => {
//   response.status(500).json({
//     status: 'error',
//     message: 'This route is not yet defined!'
//   })
// })

// export const updateUser = handleAsync(async (request: Request, response: Response) => {
//   response.status(500).json({
//     status: 'error',
//     message: 'This route is not yet defined!'
//   })
// })


// export const deleteUser = handleAsync(async (request: Request, response: Response) => {
//   response.status(500).json({
//     status: 'error',
//     message: 'This route is not yet defined!'
//   })
// })
