import { NextRequest, NextResponse } from "next/server";
import { runDueAutomations } from "@/lib/automation-service";
import { getServerEnv } from "@/lib/env";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const auth = request.headers.get("authorization");
    const expected = `Bearer ${getServerEnv().CRON_SECRET}`;

    if (auth !== expected) {
      return NextResponse.json({ error: "Invalid cron secret." }, { status: 401 });
    }

    const results = await runDueAutomations();
    return NextResponse.json({ processed: results.length, results });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Cron automation run failed." },
      { status: 400 }
    );
  }
}
