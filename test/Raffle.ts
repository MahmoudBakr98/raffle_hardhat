import hre from "hardhat";
import { expect } from "chai";
import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";

import { deployLocalRaffleContract } from "../scripts/deployLocalRaffleContract";

import { Raffle } from "../typechain-types";

describe("Raffle", function () {
  describe("Deployment", function () {
    it("Should be deployed", async function () {
      const { Raffle } = await loadFixture(deployLocalRaffleContract);
      expect(hre.ethers.isAddress(Raffle.target)).to.be.true;
    });
  });
  describe("Room Creation", function () {
    it("Should Create New room", async function () {
      const { Raffle } = await loadFixture(deployLocalRaffleContract);
      const receipt = await crateNewRoom(Raffle);
      const block = await hre.ethers.provider.getBlock(receipt!.blockNumber);
      const blockDate = block?.timestamp;
      const newRoom = await Raffle.getMyRoomInfo();

      expect(newRoom.exists).to.be.true;
      expect(newRoom.players.length).to.equal(await Raffle.MIN_PLAYERS());
      expect(newRoom.creationDate).to.equal(blockDate);
    });

    it("Should Revert if already have a room", async function () {
      const { Raffle } = await loadFixture(deployLocalRaffleContract);
      await crateNewRoom(Raffle);

      await expect(crateNewRoom(Raffle)).to.be.revertedWithCustomError(
        Raffle,
        "AlreadyHasActiveRoomError"
      );
    });
    it("Should Revert if room has not enough players", async function () {
      const { Raffle } = await loadFixture(deployLocalRaffleContract);
      await expect(
        Raffle.createNewLotRoom([{ name: "mido", color: "red" }])
      ).to.be.revertedWithCustomError(Raffle, "NotEnoughPlayersError");
    });
  });

  describe("Room Deletion", function () {
    it("Should delete my room", async () => {
      const { Raffle } = await loadFixture(deployLocalRaffleContract);
      await crateNewRoom(Raffle);
      const myRoom = await Raffle.getMyRoomInfo();
      expect(myRoom.exists).to.be.true;
      await (await Raffle.deleteMyRoom()).wait();

      const deletedRoom = await Raffle.getMyRoomInfo();
      expect(deletedRoom.exists).to.be.false;
    });
    it("Should owner only delete the room", async () => {
      // owner is the default signer
      const [owner, alice] = await hre.ethers.getSigners();

      const { Raffle } = await loadFixture(deployLocalRaffleContract);
      await crateNewRoom(Raffle);

      await expect(Raffle.connect(alice).deleteMyRoom()).to.be.revertedWithCustomError(
        Raffle,
        "UserHasNoRoomError"
      );
      await (await Raffle.connect(owner).deleteMyRoom()).wait();
      const deletedRoom = await Raffle.getMyRoomInfo();
      expect(deletedRoom.exists).to.be.false;
    });
    it("Should revert if delete not existing room", async () => {
      const { Raffle } = await loadFixture(deployLocalRaffleContract);
      await expect(Raffle.deleteMyRoom()).to.be.revertedWithCustomError(
        Raffle,
        "UserHasNoRoomError"
      );
    });
  });

  describe("winner selection", async function () {
    it("Should Select winner", async () => {
      const { Raffle } = await loadFixture(deployLocalRaffleContract);
      await crateNewRoom(Raffle);
      const selectWinnerReceipt = await (await Raffle.selectWinner()).wait();
      expect(selectWinnerReceipt).to.emit(Raffle, "RoomSelectWinnerStarted");

      //   to mock the fulfillRandomWords call
      const VRFCoordinatorAddress = await Raffle.s_vrfCoordinator();
      const VRFCoordinatorV2_5Mock = await hre.ethers.getContractAt(
        "VRFCoordinatorV2_5Mock",
        VRFCoordinatorAddress
      );
      const requestId = selectWinnerReceipt!.logs
        .map((log) => VRFCoordinatorV2_5Mock.interface.parseLog(log))
        .filter((e) => e?.name === "RandomWordsRequested")[0]!.args.requestId;

      const fulfuiledReceipt = await (
        await VRFCoordinatorV2_5Mock.fulfillRandomWords(requestId, Raffle.target)
      ).wait();

      expect(fulfuiledReceipt).to.emit(Raffle, "RoomSelectWinnerFulfilled");
    });
  });
});

async function crateNewRoom(Raffle: Raffle) {
  const tx = await Raffle.createNewLotRoom([
    { name: "mido", color: "red" },
    { name: "ahmed", color: "blue" },
  ]);
  const receipt = await tx.wait();
  return receipt;
}
