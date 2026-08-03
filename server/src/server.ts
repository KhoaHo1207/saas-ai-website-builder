import { env } from "@/config/env.js";
import { connectDB, disconnectDB } from "@/config/database.js";
import app from "@/app.js";

async function bootstrap() {
  await connectDB();

  const httpServer = app.listen(env.PORT, () => {
    console.log(`Server is running on port ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async (signal: string) => {
    console.log(`${signal} received — shutting down`);
    httpServer.close(async () => {
      try {
        await disconnectDB();
        process.exit(0);
      } catch (error) {
        console.error("Error during shutdown", error);
        process.exit(1);
      }
    });
  };

  process.on("SIGINT", () => {
    void shutdown("SIGINT");
  });
  process.on("SIGTERM", () => {
    void shutdown("SIGTERM");
  });
}

bootstrap().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
