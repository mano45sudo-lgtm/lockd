import { network } from "hardhat";

/** Local demos only: move the chain clock forward (default 8 days) to show the 7-day auto-release. */
async function main() {
  if (network.name !== "localhost" && network.name !== "hardhat") throw new Error("Only for the local chain");
  const days = Number(process.env.DAYS ?? 8);
  await network.provider.send("evm_increaseTime", [days * 24 * 60 * 60]);
  await network.provider.send("evm_mine", []);
  console.log(`Local chain moved forward ${days} days.`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
