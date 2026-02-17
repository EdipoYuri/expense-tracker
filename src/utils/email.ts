import nodemailer from "nodemailer"

type TOptions = {
  email: string
  subject: string
  message: string
}

export const sendEmail = async (options: TOptions) => {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || "587"),
    secure: false,
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD
    }
  } as any)

  const mailOptions = {
    from: 'Édipo Yuri <edipoyurirs@gmail.com>',
    to: options.email,
    subject: options.subject,
    text: options.message,
    // http:
  }

  await transporter.sendMail(mailOptions)
}