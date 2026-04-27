import assert from "node:assert/strict";
import { describe, it } from "node:test";
import hre from "hardhat";
import { getAddress, parseEther } from "viem";

const { viem } = await hre.network.create();

type SkillView = {
  publisher: string;
  price: bigint;
  metadataCid: string;
  packageCid: string;
  category: string;
  active: boolean;
};

describe("AgentSkillMarketplace", () => {
  it("publishes a skill with IPFS metadata and package CIDs", async () => {
    const [publisher] = await viem.getWalletClients();
    const marketplace = await viem.deployContract("AgentSkillMarketplace");
    const price = parseEther("0.03");

    await viem.assertions.emitWithArgs(
      marketplace.write.publishSkill([price, "bafyMetadata", "bafyPackage", "Security"], {
        account: publisher.account
      }),
      marketplace,
      "SkillPublished",
      [1n, getAddress(publisher.account.address), price, "bafyMetadata", "Security"]
    );

    const skill = (await marketplace.read.getSkill([1n])) as SkillView;

    assert.equal(skill.publisher.toLowerCase(), publisher.account.address.toLowerCase());
    assert.equal(skill.price, price);
    assert.equal(skill.metadataCid, "bafyMetadata");
    assert.equal(skill.packageCid, "bafyPackage");
    assert.equal(skill.category, "Security");
    assert.equal(skill.active, true);
  });

  it("sells exactly one active license per buyer", async () => {
    const [publisher, buyer] = await viem.getWalletClients();
    const marketplace = await viem.deployContract("AgentSkillMarketplace");
    const price = parseEther("0.05");

    await marketplace.write.publishSkill([price, "bafyMetadata", "bafyPackage", "Research"], {
      account: publisher.account
    });

    await viem.assertions.emitWithArgs(
      marketplace.write.buyLicense([1n], {
        account: buyer.account,
        value: price
      }),
      marketplace,
      "SkillLicensePurchased",
      [1n, getAddress(buyer.account.address), price]
    );

    assert.equal(await marketplace.read.hasLicense([1n, buyer.account.address]), true);

    const purchased = await marketplace.read.getPurchasedSkills([buyer.account.address]);
    assert.deepEqual(purchased, [1n]);

    await viem.assertions.revertWithCustomError(
      marketplace.write.buyLicense([1n], {
        account: buyer.account,
        value: price
      }),
      marketplace,
      "AlreadyLicensed"
    );
  });

  it("lets publishers deactivate unsafe or deprecated skills", async () => {
    const [publisher, buyer] = await viem.getWalletClients();
    const marketplace = await viem.deployContract("AgentSkillMarketplace");
    const price = parseEther("0.02");

    await marketplace.write.publishSkill([price, "bafyMetadata", "bafyPackage", "Support"], {
      account: publisher.account
    });
    await marketplace.write.setSkillActive([1n, false], {
      account: publisher.account
    });

    const skill = (await marketplace.read.getSkill([1n])) as SkillView;
    assert.equal(skill.active, false);

    await viem.assertions.revertWithCustomError(
      marketplace.write.buyLicense([1n], {
        account: buyer.account,
        value: price
      }),
      marketplace,
      "InactiveSkill"
    );
  });

  it("updates metadata and reports license ownership accurately", async () => {
    const [publisher, buyer] = await viem.getWalletClients();
    const marketplace = await viem.deployContract("AgentSkillMarketplace");
    const originalPrice = parseEther("0.01");
    const updatedPrice = parseEther("0.03");

    await marketplace.write.publishSkill([originalPrice, "bafyMetaA", "bafyPkgA", "Productivity"], {
      account: publisher.account
    });

    assert.equal(await marketplace.read.hasLicense([1n, buyer.account.address]), false);

    await marketplace.write.updateSkill([1n, updatedPrice, "bafyMetaB", "bafyPkgB", "Productivity", true], {
      account: publisher.account
    });

    await marketplace.write.buyLicense([1n], {
      account: buyer.account,
      value: updatedPrice
    });

    assert.equal(await marketplace.read.hasLicense([1n, buyer.account.address]), true);
  });
});
