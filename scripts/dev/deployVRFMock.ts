import hre from "hardhat";

export async function deployVRFMock() {
  const BASE_FEE = hre.ethers.parseEther("0.25");
  const GAS_PRICE = 1;
  const WEI_PER_UNIT_LINK = hre.ethers.parseEther("1");

  const VRFCoordinatorV2_5Mock = await hre.ethers.getContractFactory("VRFCoordinatorV2_5Mock");
  const vrfCoordinatorMock = await VRFCoordinatorV2_5Mock.deploy(
    BASE_FEE,
    GAS_PRICE,
    WEI_PER_UNIT_LINK
  );

  const tx = await vrfCoordinatorMock.createSubscription();
  const txRecipt = await tx.wait();
  const event = txRecipt!.logs
    .map((log) => vrfCoordinatorMock.interface.parseLog(log))
    .find((e) => e && e.name === "SubscriptionCreated");
  const subId = event?.args.subId.toString();
  const fundTx = await vrfCoordinatorMock.fundSubscription(subId, hre.ethers.parseEther("10"));
  fundTx.wait();

  return {
    vrfCoordinatorMock,
    subId,
  };
}

deployVRFMock().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
