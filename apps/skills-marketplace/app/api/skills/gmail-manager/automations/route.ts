import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import type { Address } from "@openalley/types/marketplace";
import { getSessionWalletFromRequest } from "@/lib/session";
import { ensureUserForWallet } from "@/lib/repositories";
import { createScheduledAutomation, getAutomationsForWallet } from "@/lib/automation-service";
import { getGmailManagerSkill } from "@/lib/skills";

const bodySchema = z.object({
  name: z.string().min(2),
  triggerType: z.enum(["scheduled", "event-triggered", "manual"]),
  schedule: z.string().optional(),
  eventCondition: z.string().optional(),
  instruction: z.string().min(1),
  requiredConfirmation: z.boolean().default(true)
});

export async function GET(request: NextRequest) {
  try {
    const walletAddress = getSessionWalletFromRequest(request);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet session required." }, { status: 401 });
    }

    const skill = getGmailManagerSkill();
    const automations = await getAutomationsForWallet(walletAddress as Address, skill.slug);
    return NextResponse.json({ automations });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load automations." },
      { status: 400 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const walletAddress = getSessionWalletFromRequest(request);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet session required." }, { status: 401 });
    }

    const body = bodySchema.parse(await request.json());
    const userId = await ensureUserForWallet(walletAddress as Address);
    const skill = getGmailManagerSkill();

    const automationId = await createScheduledAutomation({
      userId,
      walletAddress: walletAddress as Address,
      skillSlug: skill.slug,
      skillId: skill.onchainId,
      name: body.name,
      triggerType: body.triggerType,
      schedule: body.schedule,
      eventCondition: body.eventCondition,
      instruction: body.instruction,
      requiredConfirmation: body.requiredConfirmation
    });

    return NextResponse.json({ automationId }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create automation." },
      { status: 400 }
    );
  }
}
