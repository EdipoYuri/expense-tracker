import mongoose, { Document } from "mongoose"
import validator from "validator"
import bcrypt from "bcryptjs"
import crypto from "crypto"

export interface IUser extends Document {
  name: string
  email: string
  role: string
  password: string
  confirmPassword?: string
  passwordChangedAt?: Date
  passwordResetToken?: String
  passwordResetExpires?: Date
  active: boolean
  correctPassword(candidatePassword: string, userPassword: string): Promise<boolean>
  changePasswordAfter(JWTTimestamp?: number): boolean | undefined
  createPasswordResetToken(): string
}

const userSchema = new mongoose.Schema<IUser>({
  name: {
    type: String,
    required: [true, "Inform the user's name!"]
  },
  email: {
    type: String,
    required: [true, "Inform the user's e-mail!"],
    unique: true,
    lowercase: true,
    validate: [validator.isEmail, "Inform a valid e-mail!"]
  },
  role: {
    type: String,
    enum: ['admin', 'user'],
    default: 'user'
  },
  password: {
    type: String,
    required: [true, "Inform the password!"],
    minLength: 8,
    select: false
  },
  confirmPassword: {
    type: String,
    required: [true, "Confirm your password!"],
    validate: {
      validator: function (this: IUser, value: string) {
        return value === this.password
      },
      message: "The passwords must be the same!"
    }
  },
  passwordResetToken: String,
  passwordResetExpires: Date,
  passwordChangedAt: Date,
  active: {
    type: Boolean,
    default: true,
    select: false
  }
})

userSchema.pre<IUser>("save", async function () {
  if (!this.isModified('password')) return

  this.password = await bcrypt.hash(this.password, 12)
  this.confirmPassword = undefined
})

userSchema.pre<IUser>('save', function () {
  if (!this.isModified('password') || this.isNew) return

  this.passwordChangedAt = new Date(Date.now() - 1000)
})

userSchema.pre(/^find/, async function () {
  this.find({ active: { $ne: false } })
})

userSchema.methods.correctPassword = async function (candidatePassword: string, userPassword: string) {
  return await bcrypt.compare(candidatePassword, userPassword)
}

userSchema.methods.changePasswordAfter = function (JWTTimestamp: number) {
  if (this.passwordChangedAt) {
    const changedTimestamp = Math.floor(
      this.passwordChangedAt.getTime() / 1000
    )

    return JWTTimestamp < changedTimestamp
  }

  return false
}

userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString('hex')

  this.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex')

  this.passwordResetExpires = Date.now() + 10 * 60 * 1000

  return resetToken
}

export const User = mongoose.model<IUser>("User", userSchema)
