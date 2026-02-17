import type { Request, Response, NextFunction } from "express"
import { AppError } from "../utils/appError.ts"

interface MongooseCastError {
  path: string
  value: any
}

interface MongooseDuplicateError {
  errmsg: string
  code: number
}

interface MongooseValidationError {
  errors: Record<string, { message: string }>
}

interface JWTError {
  name: string
}

const handleCastErrorDB = (error: MongooseCastError): AppError => {
  const message = `Invalid ${error.path}: ${error.value}`
  return new AppError(message, 400)
}

const handleDuplicateFieldsDB = (error: MongooseDuplicateError): AppError => {
  const value = error.errmsg.match(/(["'])(\\?.)*?\1/)?.[0]
  console.log(value)

  const message = `Duplicate field value: ${value}. Please use another value!`
  return new AppError(message, 400)
}

const handleValidationErrorDB = (error: MongooseValidationError): AppError => {
  const errors = Object.values(error.errors).map((element) => element.message)

  const message = `Invalid input data. ${errors.join('. ')}`
  return new AppError(message, 400)
}

const handleJWTError = (): AppError =>
  new AppError('Invalid token. Please log in again!', 401)

const handleJWTExpiredError = (): AppError =>
  new AppError('Your token has expired! Please log in again.', 401)

const sendErrorDev = (error: AppError, response: Response): void => {
  response.status(error.statusCode).json({
    status: error.status,
    error: error,
    message: error.message,
    stack: error.stack
  })
}

const sendErrorProd = (error: AppError, response: Response): void => {
  if (error.isOperational) {
    response.status(error.statusCode).json({
      status: error.status,
      message: error.message
    })
  } else {
    console.error('ERROR 💥', error)

    response.status(500).json({
      status: 'error',
      message: 'Something went very wrong!'
    })
  }
}

export const errorHandler = (
  error: any,
  _request: Request,
  response: Response,
  _next: NextFunction
): void => {
  error.statusCode = error.statusCode || 500
  error.status = error.status || 'error'

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(error, response)
  } else if (process.env.NODE_ENV === 'production') {
    let prodError = { ...error }

    if (prodError.name === 'CastError') prodError = handleCastErrorDB(prodError)
    if (prodError.code === 11000) prodError = handleDuplicateFieldsDB(prodError)
    if (prodError.name === 'ValidationError')
      prodError = handleValidationErrorDB(prodError)
    if (prodError.name === 'JsonWebTokenError') prodError = handleJWTError()
    if (prodError.name === 'TokenExpiredError') prodError = handleJWTExpiredError()

    sendErrorProd(prodError, response)
  }
}