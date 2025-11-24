import { beforeAll, afterEach, afterAll } from "vitest";
import { server } from "./server";

// ✅ Ensure MSW starts and stops globally once per test run
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
