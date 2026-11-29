import { expect } from "chai";
import { ethers } from "hardhat";
import { time, loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";

const AMOUNT = 800_000n; // ₹8,000 in paise
const FEE_BPS = 1000n; // 10%
const FEE = (AMOUNT * FEE_BPS) / 10_000n;
const QUOTE_HASH = ethers.keccak256(ethers.toUtf8Bytes("quote terms"));
const id = (s: string) => ethers.id(s);
const WEEK = 7 * 24 * 60 * 60;

enum State { None, Created, Funded, Delivered, Released, AutoReleased, Disputed, Resolved }

async function deploy() {
  const [owner, operator, arbiter, treasury, freelancer, stranger] = await ethers.getSigners();
  const token = await ethers.deployContract("MockINR");
  const escrow = await ethers.deployContract("LockdEscrow", [
    await token.getAddress(), operator.address, arbiter.address, treasury.address, FEE_BPS,
  ]);
  await token.mint(operator.address, 10_000_000n);
  await token.connect(operator).approve(await escrow.getAddress(), ethers.MaxUint256);
  return { owner, operator, arbiter, treasury, freelancer, stranger, token, escrow };
}

async function funded() {
  const f = await deploy();
  await f.escrow.connect(f.operator).createDeal(id("d1"), f.freelancer.address, AMOUNT, QUOTE_HASH);
  await f.escrow.connect(f.operator).fund(id("d1"));
  return f;
}

async function delivered() {
  const f = await funded();
  await f.escrow.connect(f.operator).markDelivered(id("d1"));
  return f;
}

describe("LockdEscrow", () => {
  describe("setup", () => {
    it("stores config and rejects a fee above the cap", async () => {
      const { escrow, token, operator, arbiter, treasury } = await loadFixture(deploy);
      expect(await escrow.token()).to.equal(await token.getAddress());
      expect(await escrow.operator()).to.equal(operator.address);
      expect(await escrow.arbiter()).to.equal(arbiter.address);
      expect(await escrow.feeRecipient()).to.equal(treasury.address);
      expect(await escrow.AUTO_RELEASE_AFTER()).to.equal(WEEK);
      const F = await ethers.getContractFactory("LockdEscrow");
      await expect(F.deploy(await token.getAddress(), operator.address, arbiter.address, treasury.address, 1001))
        .to.be.revertedWithCustomError(escrow, "InvalidParams");
    });

    it("MockINR uses paise (2 decimals)", async () => {
      const { token } = await loadFixture(deploy);
      expect(await token.decimals()).to.equal(2);
    });
  });

  describe("createDeal (tamper-proof quote record)", () => {
    it("records payee, amount, quote hash and timestamp", async () => {
      const { escrow, operator, freelancer } = await loadFixture(deploy);
      await expect(escrow.connect(operator).createDeal(id("d1"), freelancer.address, AMOUNT, QUOTE_HASH))
        .to.emit(escrow, "DealCreated").withArgs(id("d1"), freelancer.address, AMOUNT, QUOTE_HASH, FEE_BPS);
      const d = await escrow.getDeal(id("d1"));
      expect(d.state).to.equal(State.Created);
      expect(d.quoteHash).to.equal(QUOTE_HASH);
      expect(d.acceptedAt).to.equal(await time.latest());
    });

    it("cannot be created twice, by a non-operator, or with bad params", async () => {
      const { escrow, operator, freelancer, stranger } = await loadFixture(deploy);
      await escrow.connect(operator).createDeal(id("d1"), freelancer.address, AMOUNT, QUOTE_HASH);
      await expect(escrow.connect(operator).createDeal(id("d1"), freelancer.address, AMOUNT, QUOTE_HASH))
        .to.be.revertedWithCustomError(escrow, "DealExists");
      await expect(escrow.connect(stranger).createDeal(id("d2"), freelancer.address, AMOUNT, QUOTE_HASH))
        .to.be.revertedWithCustomError(escrow, "NotOperator");
      await expect(escrow.connect(operator).createDeal(id("d3"), ethers.ZeroAddress, AMOUNT, QUOTE_HASH))
        .to.be.revertedWithCustomError(escrow, "InvalidParams");
      await expect(escrow.connect(operator).createDeal(id("d4"), freelancer.address, 0, QUOTE_HASH))
        .to.be.revertedWithCustomError(escrow, "InvalidParams");
    });
  });

  describe("fund (lock)", () => {
    it("pulls the exact amount into the contract", async () => {
      const { escrow, token, operator, freelancer } = await loadFixture(deploy);
      await escrow.connect(operator).createDeal(id("d1"), freelancer.address, AMOUNT, QUOTE_HASH);
      await expect(escrow.connect(operator).fund(id("d1"))).to.changeTokenBalances(token, [operator, escrow], [-AMOUNT, AMOUNT]);
      expect((await escrow.getDeal(id("d1"))).state).to.equal(State.Funded);
    });

    it("can't be funded twice or by a stranger", async () => {
      const { escrow, operator, stranger } = await loadFixture(funded);
      await expect(escrow.connect(operator).fund(id("d1"))).to.be.revertedWithCustomError(escrow, "BadState");
      await expect(escrow.connect(stranger).fund(id("d1"))).to.be.revertedWithCustomError(escrow, "NotOperator");
    });
  });

  describe("release", () => {
    it("can't release before delivery", async () => {
      const { escrow, operator } = await loadFixture(funded);
      await expect(escrow.connect(operator).approve(id("d1"))).to.be.revertedWithCustomError(escrow, "BadState");
      await expect(escrow.autoRelease(id("d1"))).to.be.revertedWithCustomError(escrow, "BadState");
    });

    it("approve pays the freelancer minus the fee", async () => {
      const { escrow, token, operator, freelancer, treasury } = await loadFixture(delivered);
      await expect(escrow.connect(operator).approve(id("d1")))
        .to.changeTokenBalances(token, [escrow, freelancer, treasury], [-AMOUNT, AMOUNT - FEE, FEE]);
      expect((await escrow.getDeal(id("d1"))).state).to.equal(State.Released);
      await expect(escrow.connect(operator).approve(id("d1"))).to.be.revertedWithCustomError(escrow, "BadState");
    });

    it("only the operator can approve", async () => {
      const { escrow, stranger } = await loadFixture(delivered);
      await expect(escrow.connect(stranger).approve(id("d1"))).to.be.revertedWithCustomError(escrow, "NotOperator");
    });
  });

  describe("auto-release after 7 days of silence", () => {
    it("is blocked before 7 days and open to anyone after", async () => {
      const { escrow, token, freelancer, stranger } = await loadFixture(delivered);
      const releasableAt = await escrow.releasableAt(id("d1"));
      await time.increaseTo(releasableAt - 2n);
      await expect(escrow.connect(stranger).autoRelease(id("d1")))
        .to.be.revertedWithCustomError(escrow, "TooEarly").withArgs(releasableAt);
      await time.increaseTo(releasableAt);
      await expect(escrow.connect(stranger).autoRelease(id("d1")))
        .to.emit(escrow, "DealReleased").withArgs(id("d1"), AMOUNT - FEE, FEE, true);
      expect(await token.balanceOf(freelancer.address)).to.equal(AMOUNT - FEE);
      expect((await escrow.getDeal(id("d1"))).state).to.equal(State.AutoReleased);
    });
  });

  describe("disputes", () => {
    it("freeze funds: no approve or auto-release while disputed", async () => {
      const { escrow, operator } = await loadFixture(delivered);
      await escrow.connect(operator).raiseDispute(id("d1"));
      await time.increase(WEEK + 1);
      await expect(escrow.autoRelease(id("d1"))).to.be.revertedWithCustomError(escrow, "BadState");
      await expect(escrow.connect(operator).approve(id("d1"))).to.be.revertedWithCustomError(escrow, "BadState");
    });

    it("can be raised while funded (before delivery)", async () => {
      const { escrow, operator } = await loadFixture(funded);
      await expect(escrow.connect(operator).raiseDispute(id("d1"))).to.emit(escrow, "DealDisputed");
    });

    it("only the arbiter resolves; split pays both sides, fee only on the freelancer's share", async () => {
      const { escrow, token, operator, arbiter, freelancer, treasury, stranger } = await loadFixture(delivered);
      await escrow.connect(operator).raiseDispute(id("d1"));
      await expect(escrow.connect(operator).resolveDispute(id("d1"), 1n)).to.be.revertedWithCustomError(escrow, "NotArbiter");
      await expect(escrow.connect(stranger).resolveDispute(id("d1"), 1n)).to.be.revertedWithCustomError(escrow, "NotArbiter");
      await expect(escrow.connect(arbiter).resolveDispute(id("d1"), AMOUNT + 1n)).to.be.revertedWithCustomError(escrow, "InvalidParams");
      const half = AMOUNT / 2n;
      const fee = (half * FEE_BPS) / 10_000n;
      await expect(escrow.connect(arbiter).resolveDispute(id("d1"), half))
        .to.changeTokenBalances(token, [escrow, freelancer, operator, treasury], [-AMOUNT, half - fee, AMOUNT - half, fee]);
      expect((await escrow.getDeal(id("d1"))).state).to.equal(State.Resolved);
    });

    it("full refund charges no fee", async () => {
      const { escrow, token, operator, arbiter, treasury } = await loadFixture(funded);
      await escrow.connect(operator).raiseDispute(id("d1"));
      await expect(escrow.connect(arbiter).resolveDispute(id("d1"), 0n))
        .to.changeTokenBalances(token, [escrow, operator, treasury], [-AMOUNT, AMOUNT, 0n]);
    });
  });

  describe("admin", () => {
    it("only the owner changes operator, arbiter and fee; existing deals keep their fee", async () => {
      const { escrow, owner, operator, freelancer, stranger, treasury } = await loadFixture(funded);
      await expect(escrow.connect(stranger).setOperator(stranger.address)).to.be.revertedWithCustomError(escrow, "OwnableUnauthorizedAccount");
      await expect(escrow.connect(owner).setFee(treasury.address, 1001)).to.be.revertedWithCustomError(escrow, "InvalidParams");
      await escrow.connect(owner).setFee(treasury.address, 300);
      expect((await escrow.getDeal(id("d1"))).feeBps).to.equal(FEE_BPS);
      await escrow.connect(operator).createDeal(id("d2"), freelancer.address, AMOUNT, QUOTE_HASH);
      expect((await escrow.getDeal(id("d2"))).feeBps).to.equal(300);
    });
  });
});
