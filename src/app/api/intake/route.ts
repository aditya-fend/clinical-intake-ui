import { NextResponse } from "next/server";
import { z } from "zod";

const intakeSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(80),
  lastName: z.string().trim().min(1, "Last name is required").max(80),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date of birth must be YYYY-MM-DD"),
  mrn: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9-]{4,20}$/, "Medical record number must be 4-20 letters, digits or hyphens"),
  chiefComplaint: z.string().trim().min(3, "Chief complaint is required").max(500),
  priority: z.enum(["routine", "urgent", "emergent"]),
  department: z.enum(["cardiology", "neurology", "orthopedics"]),
  consentGiven: z.literal(true, { errorMap: () => ({ message: "Consent must be given before submission" }) }),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body", issues: [] }, { status: 400 });
  }

  const parsed = intakeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        issues: parsed.error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
      },
      { status: 422 },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      referenceId: `INTAKE-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      receivedAt: new Date().toISOString(),
    },
    { status: 201 },
  );
}
