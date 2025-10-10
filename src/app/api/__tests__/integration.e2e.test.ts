/**
 * Simulate real flow: Login -> store token -> create checklist -> bulk toggle -> delete checklist
 */

import { describe, it, expect, beforeAll } from "vitest";

let accessToken: string;
let checklistId: string;

describe("SME Compliance API [@integration]", () => {
  beforeAll(async () => {
    // 1️⃣ Login and get token
    const loginRes = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "mathedirakuba@gmail.com",
        password: "Xy3ims2cB@",
      }),
    });

    const loginJson = await loginRes.json();
    accessToken = loginJson.access_token;
    console.log("🔹 Login response:", loginJson);
    expect(accessToken).toBeDefined();
  });

  it("should create a checklist successfully", async () => {
    const res = await fetch("http://localhost:3000/api/checklists", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Integration Checklist",
        summary: "Testing full flow",
        items: [{ task: "Verify integration", done: false }],
      }),
    });

    const json = await res.json();
    checklistId = json.data?.id;

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(checklistId).toBeDefined();
  });

  it("should toggle checklist items via bulk-toggle", async () => {
    console.log("🧾 checklistId before bulk toggle:", checklistId);
    const res = await fetch(
      "http://localhost:3000/api/checklists/bulk-toggle",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          checklistId,
          done: true,
        }),
      }
    );

    console.log("🧾 Sending bulk-toggle body:", {
      checklistId,
      done: true,
    });
    console.log("🔑 Access token:", accessToken.slice(0, 12));
    console.log("🌐 Checklist ID from create route:", checklistId);
    console.log("✅ Checklist ID type:", typeof checklistId);

    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
  });

  it("should delete the checklist successfully", async () => {
    const res = await fetch(
      `http://localhost:3000/api/checklists/${checklistId}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
  });
});
