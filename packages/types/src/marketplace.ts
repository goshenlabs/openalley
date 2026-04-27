export type Address = `0x${string}`;

export type RiskLevel = "Low" | "Medium" | "High" | "Critical";

export type SkillRuntimeType = "hosted" | "package" | "hybrid";

export type SkillCategory =
  | "Productivity"
  | "Research"
  | "Security"
  | "Support"
  | "Scheduling"
  | "Finance";

export type PermissionRequirement = "Required" | "Optional";

export type SkillPermission = {
  name: string;
  requirement: PermissionRequirement;
  reason: string;
  scope: string;
};

export type IntegrationRequirement = {
  key: "gmail" | "github" | "slack" | "notion" | "custom";
  label: string;
  required: boolean;
  description: string;
};

export type AgentSkillMetadata = {
  name: string;
  slug: string;
  summary: string;
  description: string;
  version: string;
  category: SkillCategory;
  agentCompatibility: string[];
  requiredPermissions: SkillPermission[];
  toolsUsed: string[];
  riskLevel: RiskLevel;
  installInstructions: string;
  packageCid: string;
  metadataCid: string;
  publisherName: string;
  publisherAddress: Address;
  license: string;
  runtimeType: SkillRuntimeType;
  integrationRequirements?: IntegrationRequirement[];
};

export type MarketplaceSkill = AgentSkillMetadata & {
  onchainId: bigint;
  priceEth: string;
  active: boolean;
  chain: "Base" | "Base Sepolia";
  installs: number;
  iconKey: "mail" | "shield" | "search" | "calendar" | "chart" | "message";
  featured?: boolean;
  updatedAt: string;
};

export type SkillActionType =
  | "summarize_unread"
  | "search_emails"
  | "draft_reply"
  | "label_emails"
  | "archive_emails"
  | "find_attachments"
  | "send_email"
  | "delete_email"
  | "bulk_archive"
  | "bulk_label";

export type SkillExecutionStatus = "queued" | "proposed" | "requires_confirmation" | "executed" | "failed";

export type SkillAction = {
  id: string;
  type: SkillActionType;
  summary: string;
  riskLevel: RiskLevel;
  requiresConfirmation: boolean;
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  createdAt: string;
};

export type SkillConfirmation = {
  id: string;
  userId: string;
  walletAddress: Address;
  skillSlug: string;
  action: SkillAction;
  status: "pending" | "approved" | "rejected" | "expired";
  createdAt: string;
  updatedAt: string;
};

export type SkillExecutionResult = {
  id: string;
  status: SkillExecutionStatus;
  responseText: string;
  proposedActions: SkillAction[];
  executedActions: SkillAction[];
  confirmations: SkillConfirmation[];
  errors: string[];
  createdAt: string;
};

export type ConnectedIntegration = {
  id: string;
  userId: string;
  walletAddress: Address;
  provider: "google";
  product: "gmail";
  connected: boolean;
  grantedScopes: string[];
  sendScopeEnabled: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AutomationTriggerType = "scheduled" | "event-triggered" | "manual";

export type SkillAutomation = {
  id: string;
  userId: string;
  walletAddress: Address;
  skillId: bigint;
  name: string;
  triggerType: AutomationTriggerType;
  schedule?: string;
  eventCondition?: string;
  instruction: string;
  requiredConfirmation: boolean;
  status: "active" | "paused";
  lastRunAt?: string;
  nextRunAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type AutomationRunHistory = {
  id: string;
  automationId: string;
  runTime: string;
  resultSummary: string;
  status: "success" | "failed" | "requires_confirmation";
  actionsProposed: number;
  actionsExecuted: number;
  confirmationsRequired: number;
};

export type HostedSkillWorkspace = {
  skill: MarketplaceSkill;
  integration: ConnectedIntegration | null;
  automations: SkillAutomation[];
  confirmations: SkillConfirmation[];
  actionHistory: SkillAction[];
};

export type LicenseRecord = {
  id: string;
  skillSlug: string;
  buyerAddress: Address;
  purchasedAt: string;
  txHash: Address;
  priceEth: string;
};

export type PublishSkillInput = {
  name: string;
  summary: string;
  description: string;
  version: string;
  category: SkillCategory;
  priceEth: string;
  agentCompatibility: string[];
  requiredPermissions: SkillPermission[];
  toolsUsed: string[];
  riskLevel: RiskLevel;
  installInstructions: string;
  publisherName: string;
  packageCid?: string;
};

export type IpfsUploadResult = {
  metadataCid: string;
  packageCid: string;
  metadataUrl: string;
  packageUrl?: string;
  mode: "pinata";
};
