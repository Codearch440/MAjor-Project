// SPDX-License-Identifier: MIT
pragma solidity >=0.8.0 <0.9.0;

contract FraudRecord {
    address public admin;
    struct FraudEntry {
        uint orderId;
        string fraudType;
        string employeeId;
        string productId;
        uint amount;
        uint timestamp;
    }
    FraudEntry[] public fraudLog;
    uint public fraudCount;

    constructor() {
        admin = msg.sender;
        fraudCount = 0;
    }

    function addFraudRecord(uint _orderId, string memory _fraudType, string memory _employeeId, string memory _productId, uint _amount) public {
        require(msg.sender == admin, "Only admin can perform this action.");
        fraudLog.push(FraudEntry(_orderId, _fraudType, _employeeId, _productId, _amount, block.timestamp));
        fraudCount++;
    }

    function getFraudRecord(uint _index) public view returns (uint, string memory, string memory, string memory, uint, uint) {
        require(_index < fraudLog.length, "Index out of bounds");
        FraudEntry storage entry = fraudLog[_index];
        return (entry.orderId, entry.fraudType, entry.employeeId, entry.productId, entry.amount, entry.timestamp);
    }

    function getFraudCount() public view returns (uint) {
        return fraudCount;
    }
}