import { NextResponse } from "next/server";
import { getSessionWalletFromCookies } from "@/lib/session";

export async function GET() {
  const walletAddress = await getSessionWalletFromCookies();

  if (!walletAddress) {
    return NextResponse.json({ authenticated: false });
  }

  return NextResponse.json({ authenticated: true, walletAddress });
}
