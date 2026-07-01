import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

type Props = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_request: Request, { params }: Props) {
  const { id } = await params;

  try {
    const db = getDb();
    await db.lead.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lead delete failed." },
      { status: 400 },
    );
  }
}
