import { network } from "hardhat";

const { viem, networkName } = await network.create();

console.log(`Deploying AgentSkillMarketplace to ${networkName}...`);

const marketplace = await viem.deployContract("AgentSkillMarketplace");

console.log("AgentSkillMarketplace address:", marketplace.address);
console.log("Set NEXT_PUBLIC_MARKETPLACE_ADDRESS to this value for the web app.");
