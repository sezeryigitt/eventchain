require('dotenv').config();
const hre = require('hardhat');

async function main() {
  const addr = process.env.VITE_CONTRACT_ADDRESS || process.env.CONTRACT_ADDRESS;
  if (!addr) throw new Error('Set CONTRACT_ADDRESS or VITE_CONTRACT_ADDRESS in env');

  const id = parseInt(process.env.SAMPLE_TICKET_ID || '1', 10);
  const priceWei = hre.ethers.parseEther(process.env.SAMPLE_TICKET_PRICE_ETH || '0.01');
  const qty = parseInt(process.env.SAMPLE_TICKET_QTY || '50', 10);

  const [owner] = await hre.ethers.getSigners();
  const c = await hre.ethers.getContractAt('TicketDapp', addr, owner);
  const tx = await c.setTicket(id, priceWei, qty);
  await tx.wait();
  console.log(`setTicket ok: id=${id} priceWei=${priceWei} qty=${qty}`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
