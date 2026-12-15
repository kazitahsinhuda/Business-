import { describe, expect, it } from "vitest";
import { buyLuxury, calculateNetWorth, dailyLuxuryUpkeep, empireRank, getWorldEvent } from "../src/world";
import { advanceDay } from "../src/economy";
import { cloneInitialState } from "../src/model";

describe("Project Empire world and progression", () => {
  it("cycles through changing city conditions", () => {
    expect(getWorldEvent(1).id).toBe("steady-market");
    expect(getWorldEvent(3).id).toBe("city-festival");
    expect(getWorldEvent(6).id).toBe("market-boom");
    expect(getWorldEvent(9).id).toBe("quiet-week");
  });

  it("charges luxury upkeep in daily settlement", () => {
    const state = cloneInitialState();
    state.cash = 30000;
    expect(buyLuxury(state, "executive-car").ok).toBe(true);
    expect(dailyLuxuryUpkeep(state)).toBe(18);
    expect(state.prestige).toBe(12);
    const before = state.cash;
    advanceDay(state);
    expect(state.cash).toBe(before + 180 - 65 - 18 - Math.floor(180 * 0.08));
  });

  it("rejects duplicate and unaffordable luxury purchases", () => {
    const state = cloneInitialState();
    expect(buyLuxury(state, "sports-car").ok).toBe(false);
    state.cash = 70000;
    expect(buyLuxury(state, "sports-car").ok).toBe(true);
    expect(buyLuxury(state, "sports-car").ok).toBe(false);
  });

  it("calculates net worth and assigns endless progression ranks", () => {
    const state = cloneInitialState();
    expect(calculateNetWorth(state)).toBe(1200);
    expect(empireRank(12000).title).toBe("Founder");
    expect(empireRank(60000).title).toBe("Business Mogul");
    expect(empireRank(1200000).title).toBe("Global Magnate");
    expect(empireRank(1200000).next).toBeNull();
  });
});
