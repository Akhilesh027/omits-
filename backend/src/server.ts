import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { logger } from "./config/logger.js";
import { Server } from "http";

let server: Server;

async function bootstrap() {
  try {
    await connectDatabase();

    server = app.listen(env.PORT, () => {
      logger.info(`Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);
      logger.info(`Swagger UI available at http://localhost:${env.PORT}/docs`);
    });

    const gracefulShutdown = async (signal: string) => {
      logger.warn(`Received ${signal}. Starting graceful shutdown...`);

      if (server) {
        server.close(async () => {
          logger.info("HTTP server closed.");
          await disconnectDatabase();
          logger.info("Database connection closed.");
          process.exit(0);
        });
      } else {
        await disconnectDatabase();
        process.exit(0);
      }
    };

    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => gracefulShutdown("SIGINT"));
  } catch (error) {
    logger.fatal("Bootstrap process failed:", error);
    process.exit(1);
  }
}

bootstrap();
