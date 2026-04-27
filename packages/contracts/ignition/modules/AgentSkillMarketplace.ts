import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const AgentSkillMarketplaceModule = buildModule("AgentSkillMarketplaceModule", (m) => {
  const marketplace = m.contract("AgentSkillMarketplace");

  return { marketplace };
});

export default AgentSkillMarketplaceModule;
