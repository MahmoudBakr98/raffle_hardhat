import hre from "hardhat";

export async function fulfillRandomWords() {
  console.log("0000");

  // const tx = await hre.ethers.provider?.getTransactionReceipt(
  //   "0x0f3d555b5ef974a8c34983d61dda9fa6b770fcba6ed87202bfc8344c8845b947"
  // );
  // console.log(
  //   "tx:",
  //   tx?.logs.map((log) => VRFCoordinatorV2_5Mock.interface.parseLog(log))
  // );

  const Raffle = await hre.ethers.getContractAt(
    "Raffle",
    "0x0165878a594ca255338adfa4d48449f69242eb8f"
  );
  const VRFCoordinatorV2_5Mock = await hre.ethers.getContractAt(
    "VRFCoordinatorV2_5Mock",
    "0x5FbDB2315678afecb367f032d93F642f64180aa3"
  );

  const tx = await VRFCoordinatorV2_5Mock.fulfillRandomWords(2, Raffle.target);
  const recepit = await tx.wait();
  console.log("recepit=>", recepit);
}

fulfillRandomWords().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
