"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, RefreshCw, ShieldAlert, Wallet } from "lucide-react";

type WorkspacePayload = {
  skill: { name: string; slug: string };
  integration: { connected: boolean; scopes?: string[]; sendScopeEnabled?: boolean };
  automations: Array<Record<string, unknown>>;
  actionHistory: Array<Record<string, unknown>>;
  confirmations: Array<Record<string, unknown>>;
};

const tabs = ["overview", "chat", "integrations", "automations", "history", "confirmations"] as const;

type Tab = (typeof tabs)[number];

async function fetchJson<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Request failed.");
  }

  return payload as T;
}

export function WorkspaceClient({ slug }: { slug: string }) {
  const [tab, setTab] = useState<Tab>("overview");
  const [status, setStatus] = useState<string>();
  const [error, setError] = useState<string>();
  const [workspace, setWorkspace] = useState<WorkspacePayload | null>(null);
  const [instruction, setInstruction] = useState("Summarize unread emails from today");
  const [automationInstruction, setAutomationInstruction] = useState("Summarize unread emails every morning and highlight urgent threads.");

  async function authWalletSession() {
    try {
      if (!window.ethereum) throw new Error("Install an injected wallet first.");
      setError(undefined);
      setStatus("Requesting wallet account...");

      const accounts = await window.ethereum.request<string[]>({ method: "eth_requestAccounts" });
      const walletAddress = accounts[0];

      if (!walletAddress) throw new Error("Wallet did not return an account.");

      const challenge = await fetchJson<{ nonce: string; message: string }>("/api/auth/wallet/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress })
      });

      setStatus("Sign the challenge in your wallet...");
      const signature = await window.ethereum.request<string>({
        method: "personal_sign",
        params: [challenge.message, walletAddress]
      });

      await fetchJson("/api/auth/wallet/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress, nonce: challenge.nonce, signature })
      });

      setStatus("Wallet authenticated.");
      await loadWorkspace();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Wallet authentication failed.");
      setStatus(undefined);
    }
  }

  async function loadWorkspace() {
    try {
      setError(undefined);
      const payload = await fetchJson<WorkspacePayload>("/api/skills/gmail-manager/workspace");
      setWorkspace(payload);
      setStatus("Workspace loaded.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed to load workspace.");
    }
  }

  async function connectGmail(enableSend: boolean) {
    window.location.href = `/api/integrations/gmail/connect?enableSend=${enableSend ? "true" : "false"}`;
  }

  async function disconnectGmail() {
    try {
      await fetchJson("/api/integrations/gmail/disconnect", { method: "POST" });
      await loadWorkspace();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Disconnect failed.");
    }
  }

  async function runChatInstruction() {
    try {
      setError(undefined);
      const result = await fetchJson<{ responseText: string; confirmations: Array<{ id: string }> }>(
        "/api/skills/gmail-manager/chat",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ instruction })
        }
      );
      setStatus(result.responseText);
      await loadWorkspace();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Chat execution failed.");
    }
  }

  async function resolveConfirmation(id: string, decision: "approve" | "reject") {
    try {
      await fetchJson(`/api/skills/gmail-manager/confirmations/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision })
      });
      await loadWorkspace();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to resolve confirmation.");
    }
  }

  async function createAutomation() {
    try {
      await fetchJson("/api/skills/gmail-manager/automations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Daily Inbox Briefing",
          triggerType: "scheduled",
          schedule: "0 8 * * *",
          instruction: automationInstruction,
          requiredConfirmation: true
        })
      });
      await loadWorkspace();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create automation.");
    }
  }

  async function runAutomation(id: string) {
    try {
      await fetchJson(`/api/skills/gmail-manager/automations/${id}/run`, { method: "POST" });
      await loadWorkspace();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to run automation.");
    }
  }

  async function pauseResumeAutomation(id: string, status: "active" | "paused") {
    try {
      await fetchJson(`/api/skills/gmail-manager/automations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      await loadWorkspace();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update automation.");
    }
  }

  const pendingConfirmations = useMemo(() => workspace?.confirmations ?? [], [workspace]);

  return (
    <div className="space-y-6">
      <header className="rounded-xl border border-line bg-white p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-moss">Hosted Skill Workspace</p>
            <h1 className="mt-2 text-3xl font-semibold text-ink">{slug}</h1>
          </div>
          <button
            type="button"
            onClick={authWalletSession}
            className="focus-ring inline-flex h-11 items-center gap-2 rounded-md border border-line bg-white px-4 text-sm font-semibold text-ink"
          >
            <Wallet className="h-4 w-4" />
            Authenticate wallet
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <button onClick={loadWorkspace} className="focus-ring inline-flex items-center gap-1 rounded-md bg-mint px-3 py-2 font-semibold text-moss">
            <RefreshCw className="h-4 w-4" /> Refresh workspace
          </button>
          <a href={`/skill/${slug}`} className="focus-ring inline-flex items-center gap-1 rounded-md px-3 py-2 font-semibold text-moss">
            Back to skill <ArrowRight className="h-4 w-4" />
          </a>
        </div>
        {status && <p className="mt-3 text-sm text-moss">{status}</p>}
        {error && <p className="mt-3 text-sm text-rose-700">{error}</p>}
      </header>

      <nav className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item}
            onClick={() => setTab(item)}
            className={`rounded-md px-3 py-2 text-sm font-semibold capitalize ${tab === item ? "bg-moss text-white" : "bg-white text-slate-700 border border-line"}`}
          >
            {item}
          </button>
        ))}
      </nav>

      {tab === "overview" && (
        <section className="rounded-xl border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-ink">Overview</h2>
          <p className="mt-2 text-slate-600">
            Buy Skill {"->"} Connect Required Accounts {"->"} Chat with Skill {"->"} Skill Executes Task {"->"} Optional Automations.
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div className="rounded-md border border-line bg-paper p-4">
              <div className="text-sm text-slate-500">Gmail integration</div>
              <div className="mt-1 font-semibold text-ink">{workspace?.integration?.connected ? "Connected" : "Not connected"}</div>
            </div>
            <div className="rounded-md border border-line bg-paper p-4">
              <div className="text-sm text-slate-500">Pending confirmations</div>
              <div className="mt-1 font-semibold text-ink">{pendingConfirmations.length}</div>
            </div>
            <div className="rounded-md border border-line bg-paper p-4">
              <div className="text-sm text-slate-500">Automations</div>
              <div className="mt-1 font-semibold text-ink">{workspace?.automations?.length ?? 0}</div>
            </div>
          </div>
        </section>
      )}

      {tab === "chat" && (
        <section className="rounded-xl border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-ink">Chat</h2>
          <p className="mt-2 text-sm text-slate-600">Use live Gmail APIs through your connected Google account.</p>
          <textarea
            value={instruction}
            onChange={(event) => setInstruction(event.target.value)}
            className="focus-ring mt-4 min-h-28 w-full rounded-md border border-line px-3 py-3"
          />
          <button
            type="button"
            onClick={runChatInstruction}
            className="focus-ring mt-3 inline-flex h-11 items-center gap-2 rounded-md bg-moss px-4 font-semibold text-white"
          >
            Execute instruction
          </button>
        </section>
      )}

      {tab === "integrations" && (
        <section className="rounded-xl border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-ink">Integrations</h2>
          <p className="mt-2 text-sm text-slate-600">Connect Gmail via Google OAuth with least privilege scopes.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button onClick={() => connectGmail(false)} className="focus-ring rounded-md bg-moss px-4 py-2 text-sm font-semibold text-white">
              Connect Gmail (no send scope)
            </button>
            <button onClick={() => connectGmail(true)} className="focus-ring rounded-md border border-moss px-4 py-2 text-sm font-semibold text-moss">
              Connect Gmail (enable send scope)
            </button>
            <button onClick={disconnectGmail} className="focus-ring rounded-md border border-line px-4 py-2 text-sm font-semibold text-slate-700">
              Disconnect Gmail
            </button>
          </div>
          {workspace?.integration?.scopes && (
            <div className="mt-4 rounded-md border border-line bg-paper p-3 text-xs">
              {workspace.integration.scopes.join("\n")}
            </div>
          )}
        </section>
      )}

      {tab === "automations" && (
        <section className="rounded-xl border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-ink">Automations</h2>
          <p className="mt-2 text-sm text-slate-600">Scheduled, event-triggered, and manual automation rules for hosted skill execution.</p>
          <textarea
            value={automationInstruction}
            onChange={(event) => setAutomationInstruction(event.target.value)}
            className="focus-ring mt-4 min-h-24 w-full rounded-md border border-line px-3 py-3"
          />
          <button onClick={createAutomation} className="focus-ring mt-3 rounded-md bg-moss px-4 py-2 text-sm font-semibold text-white">
            Create Daily Inbox Briefing
          </button>
          <div className="mt-4 space-y-3">
            {(workspace?.automations ?? []).map((item) => {
              const id = String(item.id);
              const statusValue = String(item.status ?? "active");
              return (
                <article key={id} className="rounded-md border border-line p-4">
                  <div className="font-semibold text-ink">{String(item.name ?? "Automation")}</div>
                  <div className="mt-1 text-sm text-slate-600">{String(item.instruction ?? "")}</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => runAutomation(id)} className="focus-ring rounded-md bg-mint px-3 py-1 text-xs font-semibold text-moss">Run now</button>
                    <button
                      onClick={() => pauseResumeAutomation(id, statusValue === "active" ? "paused" : "active")}
                      className="focus-ring rounded-md border border-line px-3 py-1 text-xs font-semibold text-slate-700"
                    >
                      {statusValue === "active" ? "Pause" : "Resume"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {tab === "history" && (
        <section className="rounded-xl border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-ink">Action history</h2>
          <div className="mt-4 space-y-2">
            {(workspace?.actionHistory ?? []).map((item) => (
              <article key={String(item.id)} className="rounded-md border border-line p-3 text-sm">
                <div className="font-semibold text-ink">{String(item.summary ?? item.action_type ?? "Action")}</div>
                <div className="mt-1 text-slate-600">
                  {String(item.status ?? "unknown")} · {String(item.created_at ?? "")}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === "confirmations" && (
        <section className="rounded-xl border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-ink">Pending confirmations</h2>
          <p className="mt-2 text-sm text-slate-600">Risky actions are blocked until explicitly approved.</p>
          <div className="mt-4 space-y-3">
            {pendingConfirmations.map((item) => (
              <article key={String(item.id)} className="rounded-md border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-amber-700">
                      <ShieldAlert className="h-3.5 w-3.5" /> Pending approval
                    </div>
                    <pre className="mt-2 whitespace-pre-wrap text-xs text-slate-700">{JSON.stringify(item.action_payload, null, 2)}</pre>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => resolveConfirmation(String(item.id), "approve")}
                      className="focus-ring inline-flex items-center gap-1 rounded-md bg-moss px-3 py-1 text-xs font-semibold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => resolveConfirmation(String(item.id), "reject")}
                      className="focus-ring rounded-md border border-line px-3 py-1 text-xs font-semibold text-slate-700"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
