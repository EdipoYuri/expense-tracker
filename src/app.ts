import express from "express"
import rateLimit from "express-rate-limit"
import helmet from "helmet"
import ExpressMongoSanitize from "express-mongo-sanitize"
// @ts-ignore
import xssClean from 'xss-clean'
// @ts-ignore
import hpp from 'hpp'

import { dbConnect } from "./config/dbConnect.ts"
import { routes } from "./routes/index.ts"
import { errorHandler } from "./controllers/errorController.ts"

const connection = await dbConnect()

connection.on("error", (error) => {
  console.error("Error on connect: ", error)
})

connection.once("open", () => {
  console.log("Successfully connected to the database")
})

const app = express()

// Set security HTTP headers
app.use(helmet())

// Body parser, reading data form body into request.body
app.use(express.json({ limit: '10kb' })); // Limit the size of the body

// Data sanitization against NoSQL query injection
app.use(ExpressMongoSanitize())

// Data sanitization agains XSS
app.use(xssClean())

app.use(hpp({
  // whitelist: ['duration']
})) // HTTP Parameter Polution - Prevent parameter polution

app.use(express.static(`${__dirname}/public`))

// Limit request from the same API
const limiter = rateLimit({
  max: 100,
  windowMs: 60 * 60 * 1000,
  message: 'Too many requests from this IP, please try again in an hour!'
});
app.use('/api', limiter);

routes(app)

app.use(errorHandler)

export default app