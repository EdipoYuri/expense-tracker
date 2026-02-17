import express from "express"
import * as authController from "../controllers/authController.ts"
import * as userController from "../controllers/userController.ts"

export const userRoutes = express.Router()

userRoutes.post("/signup", authController.signup)
userRoutes.post("/login", authController.login)
userRoutes.post('/forgot-password', authController.forgotPassword)
userRoutes.patch('/reset-password/:token', authController.resetPassword)
userRoutes.patch(
  '/update-password',
  authController.protect,
  authController.updatePassword
)

userRoutes.patch('/update-user', authController.protect, userController.updateUser)
userRoutes.delete('/delete-user', authController.protect, userController.deleteUser)

// userRoutes
//   .route('/')
//   .get(userController.getAllUsers)
//   .post(userController.createUser)

// userRoutes
//   .route('/:id')
//   .get(userController.getUser)
//   .patch(userController.updateUser)
//   .delete(userController.deleteUser)