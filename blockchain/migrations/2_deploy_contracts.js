const FraudRecord = artifacts.require("FraudRecord");

module.exports = function (deployer) {
  deployer.deploy(FraudRecord);
};