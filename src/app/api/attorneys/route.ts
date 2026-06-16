import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ message: "Attorneys API — to be implemented" });
}

export async function POST() {
  return NextResponse.json(
    { message: "Attorneys API — to be implemented" },
    { status: 501 },
  );
}
