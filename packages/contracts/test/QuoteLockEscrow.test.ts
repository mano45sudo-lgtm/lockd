import { expect } from "chai";
import { ethers } from "hardhat";

describe("QuoteLockEscrow (skeleton)", () => {
  it("deploys with token and arbiter", async () => {
    const [owner, arbiter] = await ethers.getSigners();
    const token = await ethers.deployContract("MockINR");
    const escrow = await ethers.deployContract("QuoteLockEscrow", [await token.getAddress(), arbiter.address]);
    expect(await escrow.token()).to.equal(await token.getAddress());
    expect(await escrow.arbiter()).to.equal(arbiter.address);
    expect(await escrow.AUTO_RELEASE_AFTER()).to.equal(7n * 24n * 60n * 60n);
    expect(owner.address).to.be.properAddress;
  });

  it("MockINR uses paise (2 decimals)", async () => {
    const token = await ethers.deployContract("MockINR");
    expect(await token.decimals()).to.equal(2);
  });
});
