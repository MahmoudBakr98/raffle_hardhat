// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.19;

 

 import "hardhat/console.sol";
import {VRFCoordinatorV2_5} from "@chainlink/contracts/src/v0.8/vrf/dev/VRFCoordinatorV2_5.sol";
import {VRFConsumerBaseV2Plus} from "@chainlink/contracts/src/v0.8/vrf/dev/VRFConsumerBaseV2Plus.sol";
import {VRFV2PlusClient} from "@chainlink/contracts/src/v0.8/vrf/dev/libraries/VRFV2PlusClient.sol";
 

contract Raffle is VRFConsumerBaseV2Plus {
    error AlreadyHasActiveRoomError();
    error NotEnoughPlayersError();
    error UserHasNoRoomError();
    error UserHasAlreadyRequestId();
    error UserHasNoWinnerRequestError();

    event RoomSelectWinnerFulfilled(address indexed roomOwner, string winner);
    event RoomSelectWinnerStarted(address indexed roomOwner, uint256 requestId);

    struct LotPlayer {
        string name;
        string color;
    }

    struct LotRoom {
        LotPlayer[] players;
        uint256 creationDate;
        bool exists;
        string winner;
        uint256 requestId;
    }

    uint256 public constant MIN_PLAYERS = 2;

    mapping(address => LotRoom) public lotRooms;
    mapping(uint256 => address) public RequestIdsRoom;

    uint256 private immutable i_subscriptionId;
    address private immutable i_vrfCoordinator;
    bytes32 private immutable i_keyHash;
    uint32 private immutable i_callbackGasLimit;
    uint16 private immutable i_requestConfirmations;
    uint32 private immutable i_numWords;

    constructor(
        uint256 subscriptionId,
        address vrfCoordinator,
        bytes32 s_keyHash,
        uint32 callbackGasLimit,
        uint16 requestConfirmations,
        uint32 numWords
    ) VRFConsumerBaseV2Plus(vrfCoordinator) {
        i_subscriptionId = subscriptionId;
        i_vrfCoordinator = vrfCoordinator;
        i_keyHash = s_keyHash;
        i_callbackGasLimit = callbackGasLimit;
        i_requestConfirmations = requestConfirmations;
        i_numWords = numWords;
    }

    function createNewLotRoom(LotPlayer[] calldata players) public {
        revertIfAlreadyHasRoom();
        revertIfNotEnoughPlayers(players, MIN_PLAYERS);

        address lotOwner = msg.sender;

        lotRooms[lotOwner].exists = true;
        lotRooms[lotOwner].creationDate = block.timestamp;

        for (uint256 i = 0; i < players.length; i++) {
            lotRooms[lotOwner].players.push(players[i]);
        }
    }

    function deleteMyRoom() public {
        revertIfUserHasNoRoom();
        delete lotRooms[msg.sender];
    }

    function selectWinner() public returns (uint256) {
        revertIfUserHasNoRoom();
        revertIfUserHasRequestId();

        uint256  requestId = VRFCoordinatorV2_5(i_vrfCoordinator)
            .requestRandomWords(
                VRFV2PlusClient.RandomWordsRequest({
                    keyHash: i_keyHash,
                    subId: i_subscriptionId,
                    requestConfirmations: i_requestConfirmations,
                    callbackGasLimit: i_callbackGasLimit,
                    numWords: i_numWords,
                    extraArgs: VRFV2PlusClient._argsToBytes(
                        VRFV2PlusClient.ExtraArgsV1({nativePayment: false})
                    )
                })
            );
        lotRooms[msg.sender].requestId =requestId;
        RequestIdsRoom[requestId] = msg.sender;
        emit RoomSelectWinnerStarted(msg.sender, requestId);

        return requestId;
    }

    function fulfillRandomWords(
        uint256 requestId,
        uint256[] calldata randomWords
    ) internal override {
        address roomOwner = RequestIdsRoom[requestId];
        if (roomOwner == address(0)) {
            revert UserHasNoWinnerRequestError();
        }
         LotPlayer[] memory roomPlayers = lotRooms[roomOwner].players;
        uint256 winnerIndex = randomWords[0] % roomPlayers.length;
        LotPlayer memory winner = roomPlayers[winnerIndex];
        lotRooms[roomOwner].winner =winner.name;
        emit RoomSelectWinnerFulfilled(roomOwner, winner.name);
     }

    //
    //                  REVERTS
    //

    function revertIfNotEnoughPlayers(
        LotPlayer[] calldata players,
        uint256 minPlayers
    ) private pure {
        if (players.length < minPlayers) {
            revert NotEnoughPlayersError();
        }
    }

    function revertIfAlreadyHasRoom() private view {
        if (lotRooms[msg.sender].exists) {
            revert AlreadyHasActiveRoomError();
        }
    }
    function revertIfUserHasNoRoom() private view {
        if (!lotRooms[msg.sender].exists) {
            revert UserHasNoRoomError();
        }
    }
    function revertIfUserHasRequestId() private view {
        if (lotRooms[msg.sender].requestId !=0) {
            revert UserHasAlreadyRequestId();
        }
    }

    //          PURE FUNCTION

    function getMyRoomInfo() public view returns (LotRoom memory) {
        return lotRooms[msg.sender];
    }

    function getRoomInfo(address roomOwner) public view returns (LotRoom memory) {
        return lotRooms[roomOwner];
    }
}
