import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ error: "Use the payment provider's test mode to verify payments." }, { status: 410 });
}
