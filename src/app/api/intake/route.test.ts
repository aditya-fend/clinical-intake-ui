import { describe, it, expect } from "vitest";

import { POST } from "./route";

const validPayload = {
  firstName: "Avery",
  lastName: "Whitfield",
  dob: "1984-03-12",
  mrn: "MRN-48213",
  chiefComplaint: "Chest pain on exertion",
  priority: "urgent",
  department: "cardiology",
  consentGiven: true,
};

const post = (body: unknown) =>
  POST(
    new Request("http://localhost/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

describe("POST /api/intake", () => {
  it("accepts a valid intake and returns a reference", async () => {
    const response = await post(validPayload);
    expect(response.status).toBe(201);
    const payload = await response.json();
    expect(payload.ok).toBe(true);
    expect(payload.referenceId).toMatch(/^INTAKE-[A-Z0-9]{8}$/);
  });

  it("rejects missing consent with field-level issues", async () => {
    const response = await post({ ...validPayload, consentGiven: false });
    expect(response.status).toBe(422);
    const payload = await response.json();
    expect(payload.error).toBe("Validation failed");
    expect(payload.issues.some((issue: { path: string }) => issue.path === "consentGiven")).toBe(true);
  });

  it("rejects malformed JSON", async () => {
    const response = await post("{not json");
    expect(response.status).toBe(400);
    expect((await response.json()).error).toBe("Invalid JSON body");
  });
});
