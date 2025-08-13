require('dotenv').config();
const hre = require('hardhat');

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log('Deploying with:', deployer.address);

  const TicketDapp = await hre.ethers.getContractFactory('TicketDapp');
  const ticketDapp = await TicketDapp.deploy();
  await ticketDapp.waitForDeployment();

  const addr = await ticketDapp.getAddress();
  console.log('TicketDapp deployed at:', addr);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
