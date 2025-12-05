import type { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.19",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    localhost: {
      chainId: 31337,
    },

    sepolia: {
      url: "https://eth-sepolia.g.alchemy.com/v2/OacxpTaMROw_lciJ9RWpghRwcCWbgTR9",
      accounts: ["c2bf6fea88921a18422459b9763920d4640526c553fa033b78da59c31377f434"],
    },
  },
};

export default config;
