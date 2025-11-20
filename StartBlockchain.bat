@echo off
cd /d "D:\SupplyChainProject"

echo --- REMOVING LOCK FILE IF EXISTS ---
if exist "ganache-data\LOCK" del "ganache-data\LOCK"

echo.
echo --- STARTING PERMANENT BLOCKCHAIN ---
echo Your addresses are now locked to the secret key.
echo.

ganache-cli -m "my super secret supply chain project key" --db ./ganache-data --port 8545 --networkId 5777

pause