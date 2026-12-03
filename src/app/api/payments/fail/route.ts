import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ error: "Payment status is managed by the payment provider." }, { status: 410 });
}
