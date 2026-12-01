import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "dotenv/config";

const key = process.env.RELAYER_PRIVATE_KEY;

const config: HardhatUserConfig = {
  solidity: { version: "0.8.24", settings: { optimizer: { enabled: true, runs: 200 } } },
  networks: {
    hardhat: {},
    localhost: { url: "http://127.0.0.1:8545" },
    amoy: {
      url: process.env.AMOY_RPC_URL ?? "https://polygon-amoy-bor-rpc.publicnode.com",
      chainId: 80002,
      accounts: key ? [key] : [],
    },
  },
};

export default config;
