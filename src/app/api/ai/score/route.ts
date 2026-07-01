import { NextResponse } from "next/server";
import { scoreLead } from "@/lib/ai";

export async function POST(request: Request) {
  const result = await scoreLead(await request.json());
  return NextResponse.json(result);
}
