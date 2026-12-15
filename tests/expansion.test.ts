import { describe, expect, it } from "vitest";
import { buyProperty, buyShares, dailyDebtInterest, dailyInvestmentValue, dailyPropertyIncome, marketPrice, repayLoan, sellShares, takeLoan } from "../src/expansion";
import { advanceDay } from "../src/economy";
import { cloneInitialState } from "../src/model";

describe("Project Empire expansion systems", () => {
  it("buys a property and starts net rent after purchase day", () => {
    const state = cloneInitialState();
    state.cash = 7000;
    expect(buyProperty(state, "studio-flat").ok).toBe(true);
    expect(state.cash).toBe(1000);
    expect(dailyPropertyIncome(state)).toBe(45);
  });

  it("rejects unaffordable and duplicate property purchases", () => {
    const state = cloneInitialState();
    expect(buyProperty(state, "studio-flat").ok).toBe(false);
    state.cash = 7000;
    expect(buyProperty(state, "studio-flat").ok).toBe(true);
    expect(buyProperty(state, "studio-flat").ok).toBe(false);
  });

  it("keeps market prices positive and deterministic for a game day", () => {
    expect(marketPrice("tech-shares", 10)).toBe(marketPrice("tech-shares", 10));
    expect(marketPrice("tech-shares", 10)).toBeGreaterThan(0);
  });

  it("buys and sells shares at the current market price", () => {
    const state = cloneInitialState();
    expect(buyShares(state, "broad-market", 2).ok).toBe(true);
    expect(state.investments[0].shares).toBe(2);
    expect(dailyInvestmentValue(state)).toBeGreaterThan(0);
    expect(sellShares(state, "broad-market", 1).ok).toBe(true);
    expect(state.investments[0].shares).toBe(1);
    expect(sellShares(state, "broad-market", 2).ok).toBe(false);
  });

  it("charges loan interest and supports partial repayment", () => {
    const state = cloneInitialState();
    expect(takeLoan(state, 1000).ok).toBe(true);
    expect(state.cash).toBe(2200);
    expect(state.debt).toBe(1000);
    expect(dailyDebtInterest(state)).toBe(5);
    expect(repayLoan(state, 500).ok).toBe(true);
    expect(state.debt).toBe(500);
    expect(state.cash).toBe(1700);
  });

  it("includes property income, tax and loan interest in daily settlement", () => {
    const state = cloneInitialState();
    state.cash = 7000;
    buyProperty(state, "studio-flat");
    takeLoan(state, 500);
    const before = state.cash;
    advanceDay(state);
    expect(state.day).toBe(2);
    expect(state.cash).toBeGreaterThan(before);
  });
});