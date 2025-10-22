import dotenv from "dotenv";
import path from "path";

const envFile =
  process.env.NODE_ENV === "test"
    ? ".env.test"
    : process.env.NODE_ENV === "development"
    ? ".env.local"
    : ".env";

dotenv.config({ path: path.resolve(process.cwd(), envFile) });
console.log(`🌱 Loaded environment from: ${envFile}`);
