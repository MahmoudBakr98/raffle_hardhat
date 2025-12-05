import hre from "hardhat";
import { Addressable } from "ethers";
import { deployVRFMock } from "./deployVRFMock";

export async function deployLocalRaffleContract() {
  console.log("network name:", hre.network.name);
  console.log("network chainId:", hre.network.config.chainId);
  const { vrfCoordinatorMock, subId } = await deployVRFMock();

  const configs = await getLocalContractConfig({
    vrfCoordinatorAddress: vrfCoordinatorMock.target,
    subId,
  });
  const raffleContract = await hre.ethers.getContractFactory("Raffle");
  const Raffle = await raffleContract.deploy(
    configs.subscriptionId,
    configs.vrfCoordinatorV2,
    configs.gasLane,
    configs.callbackGasLimit,
    configs.requestConfirmations,
    configs.numWords
  );

  await addConsumerToVRFSubscription(
    configs.vrfCoordinatorV2,
    configs.subscriptionId,
    Raffle.target
  );

  console.log("Local Raffle Address:", Raffle.target);
  console.log("Local vrfCoordinatorMock Address:", vrfCoordinatorMock.target);
  return { Raffle };
}

deployLocalRaffleContract();

async function getLocalContractConfig({
  vrfCoordinatorAddress,
  subId,
}: {
  vrfCoordinatorAddress: Addressable | string;
  subId: string;
}) {
  return {
    subscriptionId: subId,
    vrfCoordinatorV2: vrfCoordinatorAddress,
    gasLane: "0x474e34a077df58807dbe9c96d3c009b23b3c6d0cce433e59bbf5b34f823bc56c",
    callbackGasLimit: 500000,
    requestConfirmations: 3,
    numWords: 1,
  };
}

async function addConsumerToVRFSubscription(
  vrfCoordinatorV2: Addressable | string,
  subId: string,
  consumer: Addressable | string
) {
  const VRFCoordinatorV2_5Mock = await hre.ethers.getContractAt(
    "VRFCoordinatorV2_5Mock",
    vrfCoordinatorV2
  );
  await VRFCoordinatorV2_5Mock.addConsumer(subId, consumer);
  await VRFCoordinatorV2_5Mock.getSubscription(subId);
}
