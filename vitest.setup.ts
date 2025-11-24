import "@testing-library/jest-dom";
import { beforeAll, afterEach, afterAll } from "vitest";
import dotenv from "dotenv";
import path from "path";
import "@/lib/env"; // ✅ loads and validates env vars through Zod
import { server } from "./src/test-utils/msw/server";

// 🧠 Determine correct .env file automatically
const envFile = process.env.NODE_ENV === "test" ? ".env.test" : ".env.local";

dotenv.config({ path: path.resolve(process.cwd(), envFile) });

console.log(`🧩 Loaded environment from: ${envFile}`);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// 🧪 Optional test utilities
import "@testing-library/jest-dom";
