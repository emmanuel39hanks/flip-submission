import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: env("DATABASE_URL"),
  },
  migrations: {
    path: "prisma/migrations",
  },
  // Ensure the client generator knows where to find the schema if needed,
  // typically handled by CLI, but config ensures `db push` works.
});
