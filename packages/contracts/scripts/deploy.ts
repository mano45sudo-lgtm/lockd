import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ethers, network } from "hardhat";

/**
 * Deploys MockINR + LockdEscrow.
 * The deployer is the Lockd server wallet ("relayer"): it owns MockINR (mints after simulated UPI)
 * and is the escrow operator. ARBITER_ADDRESS / FEE_RECIPIENT default to the deployer for demos.
 */
async function main() {
  const [deployer] = await ethers.getSigners();
  const arbiter = process.env.ARBITER_ADDRESS || deployer.address;
  const feeRecipient = process.env.FEE_RECIPIENT || deployer.address;
  const feeBps = Number(process.env.FEE_BPS ?? 1000);

  const token = await ethers.deployContract("MockINR");
  await token.waitForDeployment();
  const escrow = await ethers.deployContract("LockdEscrow", [await token.getAddress(), deployer.address, arbiter, feeRecipient, feeBps]);
  await escrow.waitForDeployment();

  const { chainId } = await ethers.provider.getNetwork();
  const out = {
    network: network.name,
    chainId: Number(chainId),
    token: await token.getAddress(),
    escrow: await escrow.getAddress(),
    operator: deployer.address,
    arbiter,
    feeRecipient,
    feeBps,
    deployedAt: new Date().toISOString(),
  };
  const dir = path.join(__dirname, "..", "deployments");
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, `${network.name}.json`), JSON.stringify(out, null, 2) + "\n");

  console.log(`Deployed to ${network.name} (chainId ${out.chainId}). Add to apps/web/.env:\n`);
  console.log(`ESCROW_MODE="chain"`);
  console.log(`ESCROW_CONTRACT_ADDRESS="${out.escrow}"`);
  console.log(`TOKEN_CONTRACT_ADDRESS="${out.token}"`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
