import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { dailyTargetSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const body = dailyTargetSchema.parse(await request.json());
  const db = getDb();
  const target = await db.dailyTarget.create({ data: body });
  return NextResponse.json(target);
}
