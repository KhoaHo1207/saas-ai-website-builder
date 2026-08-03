import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { errorHandler, notFoundHandler } from "@/middlewares/index.js";
import { env } from "@/config/env.js";
import connectDB from "./config/connectdb.js";
import { authRouter } from "@/modules/auth/index.js";

const app: Express = express();

app.use(
  cors({
    origin:
      env.NODE_ENV === "production"
        ? env.FRONTEND_PROD_ORIGINS?.split(",")
        : env.FRONTEND_DEV_ORIGINS?.split(","),
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(helmet());
app.use(morgan("dev"));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

connectDB();

app.get("/", (_req, res) => {
  res.json({ success: true, message: "Server is running" });
});

app.use("/api/auth", authRouter);

// Register feature routers above this line.
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
