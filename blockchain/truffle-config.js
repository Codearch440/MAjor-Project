module.exports = {
  networks: {
    development: {
     host: "127.0.0.1",
     port: 8545,            // Matches Ganache
     network_id: "*",       // Matches any network
    },
  },
  compilers: {
    solc: {
      version: "0.8.19",    // Fixes the compiler version
    }
  }
};