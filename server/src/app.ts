import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { errorHandler, notFoundHandler } from "@/middlewares/index.js";
import { env } from "@/config/env.js";
import { authRouter } from "@/modules/auth/index.js";
import { userRouter } from "@/modules/user/index.js";
import { projectRouter } from "@/modules/project/index.js";

const app: Express = express();

if (env.isProd) {
  app.set("trust proxy", 1);
}

app.use(
  cors({
    origin: env.FRONTEND_ORIGINS,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(helmet());
app.use(morgan(env.isProd ? "combined" : "dev"));
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req, res) => {
  res.json({ success: true, message: "OK" });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/user", userRouter);
app.use("/api/v1/project", projectRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
