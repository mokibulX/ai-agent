import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";

const schema = z.object({
  leadId: z.string().min(1),
  dueAt: z.string().min(1),
  task: z.string().min(1),
  priority: z.coerce.number().int().min(1).max(3).default(2),
});

export async function GET() {
  const db = getDb();
  const followUps = await db.followUp.findMany({
    where: { status: "OPEN" },
    include: { lead: true },
    orderBy: { dueAt: "asc" },
  });
  return NextResponse.json(followUps);
}

export async function POST(request: Request) {
  const body = schema.parse(await request.json());
  const db = getDb();
  const followUp = await db.followUp.create({
    data: {
      leadId: body.leadId,
      dueAt: new Date(body.dueAt),
      task: body.task,
      priority: body.priority,
    },
  });
  return NextResponse.json(followUp, { status: 201 });
}
