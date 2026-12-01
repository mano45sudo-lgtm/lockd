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

  if (network.name !== "hardhat" && network.name !== "localhost") {
    if (!process.env.RELAYER_PRIVATE_KEY) throw new Error("Set RELAYER_PRIVATE_KEY in packages/contracts/.env (a new testnet-only wallet).");
    const balance = await ethers.provider.getBalance(deployer.address);
    console.log(`Deployer ${deployer.address}: ${ethers.formatEther(balance)} POL`);
    if (balance === 0n) throw new Error(`No POL for gas. Fund ${deployer.address} from https://faucet.polygon.technology (Amoy), then rerun.`);
  }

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
  if (network.name === "amoy") {
    console.log(`CHAIN_RPC_URL="${process.env.AMOY_RPC_URL ?? "https://polygon-amoy-bor-rpc.publicnode.com"}"`);
    console.log(`CHAIN_EXPLORER_URL="https://amoy.polygonscan.com"`);
    console.log(`RELAYER_PRIVATE_KEY=<same key as packages/contracts/.env>`);
    console.log(`\nContract: https://amoy.polygonscan.com/address/${out.escrow}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
