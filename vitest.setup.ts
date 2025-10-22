import "@testing-library/jest-dom";
import dotenv from "dotenv";
import path from "path";
import "@/lib/env"; // ✅ loads and validates env vars through Zod

// 🧠 Determine correct .env file automatically
const envFile = process.env.NODE_ENV === "test" ? ".env.test" : ".env.local";

dotenv.config({ path: path.resolve(process.cwd(), envFile) });

console.log(`🧩 Loaded environment from: ${envFile}`);

// 🧪 Optional test utilities
import "@testing-library/jest-dom";
