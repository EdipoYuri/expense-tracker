import jwt from "jsonwebtoken"
import type { NextFunction, Request, Response } from "express"
import crypto from "crypto"

import { User, type IUser } from "../models/UserModel.ts"
import { handleAsync } from "../utils/handleAsync.ts"
import { AppError } from "../utils/appError.ts"
import { sendEmail } from "../utils/email.ts"

declare global {
  namespace Express {
    interface Request {
      user?: any
    }
  }
}

const signToken = (id: string) => {
  return jwt.sign({
    id
  }, process.env.JWT_SECRET as string, {
    expiresIn: (process.env.JWT_EXPIRES_IN as any) || '7d'
  })
}

const createAndSendToken = (user: IUser, statusCode: number, response: Response) => {
  const token = signToken(user._id.toString())
  const cookieOptions = {
    expires: new Date(Date.now() + (Number(process?.env?.JWT_COOKIE_EXPIRES_IN) || 90) * 24 * 60 * 60 * 1000),
    secure: true,
    httpOnly: true,
  }

  if (process.env.NODE_ENV === 'production') cookieOptions.secure = true

  response.cookie('jwt', token, cookieOptions)

  user.password = undefined

  response.status(statusCode).json({
    message: "User successfully created!",
    token,
    data: user
  })
}

export const signup = handleAsync(async (request: Request, response: Response, _next: NextFunction) => {
  const newUser = await User.create({
    name: request.body.name,
    email: request.body.email,
    password: request.body.password,
    confirmPassword: request.body.password
  })

  createAndSendToken(newUser, 201, response)
})

export const login = handleAsync(async (request: Request, response: Response, next: NextFunction) => {
  const { email, password } = request.body

  if (!email || !password) {
    return next(new AppError("Please provide e-mail and password", 400))
  }

  const user = await User.findOne({ email }).select('+password')

  if (!user || !(await user.correctPassword(password, user.password))) {
    return next(new AppError('Incorrect e-mail and/or password', 401))
  }

  createAndSendToken(user, 200, response)
})

export const protect = handleAsync(async (request: Request, _response: Response, next: NextFunction) => {
  let token

  if (request.headers.authorization && request.headers.authorization.startsWith('Bearer')) {
    token = request.headers.authorization.split(' ')[1]
  }

  if (!token) {
    return next(new AppError('You are not logged in.', 401))
  }

  const decoded = await jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload

  const freshUser = await User.findById(decoded.id)

  if (!freshUser) return next(
    new AppError('User does no longer exist.', 401)
  )

  if (freshUser.changePasswordAfter(decoded.iat)) {
    return next(new AppError('User recently changed password! Please log in again.', 401))
  }

  request.user = freshUser

  next()
})

export const restrictTo = (...roles: string[]) => {
  return (request: Request, _response: Response, next: NextFunction) => {
    if (!roles.includes(request.user.role)) {
      return next(new AppError(
        'You do not have permission to perform this action',
        403
      ))
    }

    next()
  }
}

export const forgotPassword = handleAsync(async (request: Request, response: Response, next: NextFunction) => {
  const user = await User.findOne({ email: request.body.email })

  if (!user) {
    return next(new AppError(
      'User with the provided e-mail not found.',
      404
    ))
  }

  const resetToken = user.createPasswordResetToken()
  await user.save({ validateBeforeSave: false })

  const resetURL = `${request.protocol}://${request.get('host')}/api/v1/users/reset-password/${resetToken}`
  const message = `Forgot your password? Submit a PATCH request with your new password and passwordConfirm to: ${resetURL}.\nIf you didn't forget your password, please ignore this e-mail.`

  try {
    await sendEmail({
      email: user.email,
      subject: 'Your password reset token (valid for 10 minutes)',
      message
    })

    response.status(200).json({
      status: 'success',
      message: 'Token sent to email'
    })
  } catch (error) {
    user.passwordResetToken = undefined
    user.passwordResetExpires = undefined
    await user.save({ validateBeforeSave: false })

    return next(new AppError(
      'There was an error sending the e-mail. Try again later.',
      500
    ))
  }
})

export const resetPassword = handleAsync(async (request: Request, response: Response, next: NextFunction) => {
  if (!request.params.token) {
    return next(new AppError('Invalid or missing token', 400))
  }

  const token = Array.isArray(request.params.token) ? request.params.token[0] : request.params.token

  const hashedToken = crypto
    .createHash('sha256')
    .update(token as string)
    .digest('hex')

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: {
      $gt: Date.now()
    }
  })

  if (!user) {
    return next(new AppError('Token is invalid or has expired', 400))
  }

  user.password = request.body.password
  user.confirmPassword = request.body.confirmPassword
  user.passwordResetToken = undefined
  user.passwordResetExpires = undefined

  await user.save()

  createAndSendToken(user, 200, response)
})

export const updatePassword = handleAsync(async (request: Request, response: Response, next: NextFunction) => {
  const user = await User.findById(request.user.id).select('+password')

  if (!user) {
    return next(new AppError(
      'User not found.',
      404
    ))
  }

  if (!(await user?.correctPassword(request.body.correntPassword, user.password))) {
    return next(new AppError(
      'Your current password is wrong.', 401
    ))
  }

  user.password = request.body.newPassword
  user.confirmPassword = request.body.confirmNewPassword
  await user.save()

  createAndSendToken(user, 200, response)
})