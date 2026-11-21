import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  const token = await ethers.deployContract("MockINR");
  await token.waitForDeployment();
  const escrow = await ethers.deployContract("QuoteLockEscrow", [await token.getAddress(), deployer.address]);
  await escrow.waitForDeployment();
  console.log("TOKEN_CONTRACT_ADDRESS=" + (await token.getAddress()));
  console.log("ESCROW_CONTRACT_ADDRESS=" + (await escrow.getAddress()));
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
