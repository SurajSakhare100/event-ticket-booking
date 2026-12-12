import "dotenv/config";
import { app } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";

const PORT = Number(process.env.PORT || 5000);

async function startServer(): Promise<void> {
  await connectDatabase();

  const server = app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

startServer().catch(async (error) => {
  console.error("Failed to start server:", error);
  await disconnectDatabase();
  process.exit(1);
});
