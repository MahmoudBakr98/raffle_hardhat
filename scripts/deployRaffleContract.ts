import hre from "hardhat";

deployRaffleContract();

export async function deployRaffleContract() {
  try {
    console.log("deploy starting......");
    const configs = getRaffleConfigs();
    console.log("deploy configs......", configs);

    const raffleContract = await hre.ethers.getContractFactory("Raffle");
    console.log("Getting raffle contract......");
    const Raffle = await raffleContract.deploy(
      configs.subscriptionId,
      configs.vrfCoordinatorV2,
      configs.gasLane,
      configs.callbackGasLimit,
      configs.requestConfirmations,
      configs.numWords
    );

    console.log("Raffle Contract Address:", Raffle.target);
    return { Raffle };
  } catch (e) {
    console.log("Error: Contract Not Deployed..\n", e);
  }
}

function getRaffleConfigs() {
  return getSepoliaEthConfig();
}

function getSepoliaEthConfig() {
  return {
    vrfCoordinatorV2: "0x9ddfaca8183c41ad55329bdeed9f6a8d53168b1b",
    subscriptionId: "8429836536236903600262228343025386736566141078519124405394308590316269532314",
    gasLane: "0x787d74caea10b2b357790d5b5247c2f63d1d91572a9846f780606e4d953677ae",
    callbackGasLimit: 500000,
    requestConfirmations: 3,
    numWords: 1,
  };
}
