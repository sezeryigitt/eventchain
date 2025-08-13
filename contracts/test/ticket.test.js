const { expect } = require('chai');
const hre = require('hardhat');

describe('TicketDapp', function () {
  it('sets ticket and allows a buy', async function () {
    const [owner, buyer] = await hre.ethers.getSigners();
    const TicketDapp = await hre.ethers.getContractFactory('TicketDapp');
    const c = await TicketDapp.deploy();
    await c.waitForDeployment();

    await c.connect(owner).setTicket(1, 100n, 2);
    const t = await c.tickets(1);
    expect(t.priceWei).to.equal(100n);

    await expect(c.connect(buyer).buy(1, { value: 100n }))
      .to.emit(c, 'TicketPurchased');
  });
});
