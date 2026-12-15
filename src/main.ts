import "./style.css";
import { advanceDay, branchCost, buyBusiness, dailyBusinessProfit, hireEmployee, openBranch, upgradeBusiness, upgradeCost } from "./economy";
import { BUSINESS_CATALOG, INVESTMENT_CATALOG, LUXURY_CATALOG, PROPERTY_CATALOG, type GameState } from "./model";
import { buyProperty, buyShares, dailyInvestmentValue, marketPrice, repayLoan, sellShares, takeLoan } from "./expansion";
import { loadGame, saveGame } from "./save";
import { buyLuxury, calculateNetWorth, dailyLuxuryUpkeep, empireRank, getWorldEvent } from "./world";
import { achievementTitle, claimContract, contractProgress, ensureContracts, headquartersBusinessBonus, headquartersUpgradeCost, refreshAchievements, upgradeHeadquarters } from "./progression";

const root = document.querySelector<HTMLDivElement>("#app");
if (!root) throw new Error("App root was not found.");

let state: GameState = loadGame();
ensureContracts(state);
refreshAchievements(state);
let notice = "Your next move is yours to make.";

function money(value: number): string {
  return "$" + Math.round(value).toLocaleString("en-US");
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char] ?? char);
}

function persist(): void {
  if (!saveGame(state)) notice = "Save unavailable on this device. Check browser storage settings.";
}

function render(): void {
  const baseOwned = state.businesses.reduce((sum, business) => sum + dailyBusinessProfit(business), 0);
  const worldEvent = getWorldEvent(state.day);
  const managedOwned = Math.round(baseOwned * headquartersBusinessBonus(state.headquartersLevel));
  const owned = Math.round(managedOwned * worldEvent.businessMultiplier);
  const luxuryUpkeep = dailyLuxuryUpkeep(state);
  const netWorth = calculateNetWorth(state);
  const rank = empireRank(netWorth);
  const propertyNet = state.properties.reduce((sum, property) => sum + property.rent - property.maintenance, 0);
  const interest = Math.ceil(state.debt * 0.005);
  const taxable = Math.max(0, state.job.salary + owned + propertyNet);
  const dailyNet = state.job.salary + owned + propertyNet - 65 - interest - luxuryUpkeep - Math.floor(taxable * 0.08);
  const portfolioValue = dailyInvestmentValue(state);
  root!.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <a class="brand" href="#" aria-label="Project Empire home"><span class="brand-mark">E</span><span>PROJECT <b>EMPIRE</b></span></a>
        <div class="day-pill">DAY <strong>${state.day}</strong></div>
      </header>
      <main>
        <section class="hero">
          <div class="hero-copy">
            <p class="eyebrow">YOUR STORY STARTS HERE</p>
            <h1>Build something<br><span>that lasts.</span></h1>
            <p class="sub">Work smart. Build businesses. Grow your empire, one decision at a time.</p>
          </div>
          <div class="city-art" aria-hidden="true">
            <div class="sun"></div><div class="tower tower-a"></div><div class="tower tower-b"></div><div class="tower tower-c"></div><div class="road"></div>
          </div>
        </section>

        <section class="stats-grid" aria-label="Your finances">
          <article class="stat-card cash-card"><span>AVAILABLE CASH</span><strong>${money(state.cash)}</strong><small>Ready to use</small></article>
          <article class="stat-card"><span>DAILY INCOME</span><strong class="positive">+${money(state.job.salary + owned)}</strong><small>Job + businesses</small></article>
          <article class="stat-card"><span>DAILY NET</span><strong class="${dailyNet >= 0 ? "positive" : "negative"}">${dailyNet >= 0 ? "+" : ""}${money(dailyNet)}</strong><small>After costs, tax & interest</small></article>
        </section>

        <section class="columns">
          <div class="main-column">
            <section class="panel career-panel">
              <div class="section-heading"><div><p class="eyebrow">PHASE 01 · YOUR CAREER</p><h2>The day job</h2></div><span class="tag">EMPLOYED</span></div>
              <div class="career-row"><div class="avatar">${escapeHtml(state.playerName.slice(0,1).toUpperCase())}</div><div class="career-info"><strong>${escapeHtml(state.job.title)}</strong><span>Next: ${escapeHtml(state.job.nextTitle)}</span></div><div class="salary"><strong>${money(state.job.salary)}</strong><span>per day</span></div></div>
              <div class="progress-label"><span>Promotion progress</span><span>${state.daysInRole} / ${state.job.promotionDays} days</span></div>
              <div class="progress"><i style="width:${Math.min(100, state.daysInRole / state.job.promotionDays * 100)}%"></i></div>
              <p class="muted">Keep showing up. Promotions increase your daily salary.</p>
            </section>

            <section class="panel">
              <div class="section-heading"><div><p class="eyebrow">PHASE 02 · OWNERSHIP</p><h2>Your businesses</h2></div><span class="count">${state.businesses.length} owned</span></div>
              ${state.businesses.length ? state.businesses.map((business) => `
                <article class="business-owned">
                  <div class="business-icon">${business.kind === "Retail" ? "▦" : business.kind === "Services" ? "✦" : "☕"}</div>
                  <div class="business-detail"><strong>${escapeHtml(business.name)}</strong><span>Level ${business.level} · ${business.employees} team member${business.employees === 1 ? "" : "s"}</span><small>Revenue ${money(Math.round(business.revenue * (1 + (business.level - 1) * .55)))} · Operating costs ${money(Math.round(business.supplies * (1 + (business.level - 1) * .55) + business.wages + Math.max(0, business.employees - 1) * 28))}</small></div>
                  <div class="profit"><strong class="${dailyBusinessProfit(business) >= 0 ? "positive" : "negative"}">${dailyBusinessProfit(business) >= 0 ? "+" : ""}${money(dailyBusinessProfit(business))}</strong><span>daily net</span></div>
                  <div class="business-actions"><button class="secondary" data-action="hire" data-id="${business.id}">Hire team</button><button class="secondary" data-action="upgrade" data-id="${business.id}">Upgrade · ${money(upgradeCost(business))}</button><button class="secondary" data-action="branch" data-id="${business.id}">Open branch · ${money(branchCost(state, business))}</button></div>
                </article>`).join("") : `<div class="empty-state"><div class="empty-icon">＋</div><strong>Your empire is waiting.</strong><p>Buy your first business below and start earning beyond your salary.</p></div>`}
            </section>


            <section class="panel expansion-panel">
              <div class="section-heading"><div><p class="eyebrow">PHASE 03 · REAL ESTATE</p><h2>Property portfolio</h2></div><span class="count">${state.properties.length} owned</span></div>
              <p class="muted">Purchase homes and commercial units. They earn rent daily, but maintenance is always due.</p>
              ${state.properties.length ? state.properties.map((property) => `<article class="expansion-row"><div><strong>${escapeHtml(property.name)}</strong><span>${escapeHtml(property.type)} · Bought day ${property.purchasedOn}</span></div><b class="positive">+${money(property.rent - property.maintenance)}<small>/day net</small></b></article>`).join("") : ""}
              <div class="catalog-grid">
                ${PROPERTY_CATALOG.map((property) => {
                  const ownedProperty = state.properties.some((item) => item.id === property.id);
                  return `<article class="catalog-card"><strong>${escapeHtml(property.name)}</strong><span>${escapeHtml(property.type)}</span><b>${money(property.purchaseCost)}</b><small>Rent ${money(property.rent)} · upkeep ${money(property.maintenance)} / day</small><button class="buy-button" data-action="property" data-id="${property.id}" ${ownedProperty || state.cash < property.purchaseCost ? "disabled" : ""}>${ownedProperty ? "Owned" : state.cash < property.purchaseCost ? "Not enough cash" : "Buy property"}</button></article>`;
                }).join("")}
              </div>
            </section>

            <section class="panel expansion-panel">
              <div class="section-heading"><div><p class="eyebrow">PHASE 04 · FINANCIAL SYSTEM</p><h2>Loans & cash flow</h2></div><span class="tag">8% income tax</span></div>
              <div class="finance-summary"><div><span>Outstanding debt</span><strong class="${state.debt > 0 ? "negative" : "positive"}">${money(state.debt)}</strong></div><div><span>Daily interest (0.5%)</span><strong>${money(Math.ceil(state.debt * 0.005))}</strong></div></div>
              <p class="muted">Loans give you cash now, but interest is charged every day. Borrow carefully; total debt is capped at $10,000.</p>
              <div class="loan-actions">
                <button class="secondary" data-action="loan" data-amount="500">Borrow $500</button>
                <button class="secondary" data-action="loan" data-amount="1000">Borrow $1,000</button>
                <button class="secondary" data-action="loan" data-amount="2000">Borrow $2,000</button>
                <button class="secondary" data-action="loan" data-amount="3000">Borrow $3,000</button>
                <button class="secondary" data-action="repay" data-amount="500" ${state.debt <= 0 || state.cash < 500 ? "disabled" : ""}>Repay $500</button>
                <button class="secondary" data-action="repay" data-amount="1000" ${state.debt <= 0 || state.cash < 1000 ? "disabled" : ""}>Repay $1,000</button>
              </div>
            </section>

            <section class="panel expansion-panel">
              <div class="section-heading"><div><p class="eyebrow">PHASE 05 · INVESTMENTS</p><h2>Market exchange</h2></div><span class="count">Portfolio ${money(portfolioValue)}</span></div>
              <p class="muted">Prices move each game day. Funds are steadier; individual sectors can swing more sharply. Returns are never guaranteed.</p>
              ${INVESTMENT_CATALOG.map((item) => {
                const holding = state.investments.find((entry) => entry.id === item.id);
                const price = marketPrice(item.id, state.day);
                const value = holding ? holding.shares * price : 0;
                return `<article class="market-investment"><div class="market-investment-head"><div><strong>${escapeHtml(item.name)}</strong><span>${item.risk} risk · ${holding?.shares ?? 0} shares</span></div><b>${money(price)}<small>/ share</small></b></div>${holding ? `<div class="holding-line">Value ${money(value)} · Average cost ${money(holding.averageCost)}</div>` : ""}<div class="business-actions"><button class="secondary" data-action="invest" data-id="${item.id}" ${state.cash < price ? "disabled" : ""}>Buy 1 share</button><button class="secondary" data-action="sell" data-id="${item.id}" ${!holding ? "disabled" : ""}>Sell 1 share</button></div></article>`;
              }).join("")}
            </section>

            <section class="panel expansion-panel">
              <div class="section-heading"><div><p class="eyebrow">PHASE 06 · LIVING WORLD</p><h2>City pulse</h2></div><span class="tag">DAY ${state.day}</span></div>
              <article class="world-event"><strong>${escapeHtml(worldEvent.name)}</strong><p>${escapeHtml(worldEvent.description)}</p><small>Business income modifier: ${Math.round((worldEvent.businessMultiplier - 1) * 100)}%</small></article>
              <p class="muted">The city changes as time passes. Different conditions affect the income your businesses generate.</p>
            </section>

            <section class="panel expansion-panel">
              <div class="section-heading"><div><p class="eyebrow">PHASE 07 · LUXURY & LIFESTYLE</p><h2>Live the success</h2></div><span class="count">${state.luxuryAssets.length} owned</span></div>
              <div class="finance-summary"><div><span>Daily luxury upkeep</span><strong>${money(luxuryUpkeep)}</strong></div><div><span>Luxury assets</span><strong>${state.luxuryAssets.length}</strong></div></div>
              <p class="muted">Luxury purchases are permanent assets, but each one adds daily upkeep. Buy only when your cash flow can support it.</p>
              ${LUXURY_CATALOG.map((item) => {
                const ownedLuxury = state.luxuryAssets.includes(item.id);
                return `<article class="luxury-row"><div><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.description)}</span><small>Upkeep ${money(item.upkeep)}/day · Prestige +${item.prestige}</small></div><b>${money(item.price)}</b><button class="secondary" data-action="luxury" data-id="${item.id}" ${ownedLuxury || state.cash < item.price ? "disabled" : ""}>${ownedLuxury ? "Owned" : state.cash < item.price ? "Not enough cash" : "Purchase"}</button></article>`;
              }).join("")}
            </section>

            <section class="panel expansion-panel">
              <div class="section-heading"><div><p class="eyebrow">PHASE 08 · ENDLESS EMPIRE</p><h2>Your empire status</h2></div><span class="tag">NO FINAL LEVEL</span></div>
              <div class="empire-score"><span>ESTIMATED NET WORTH</span><strong>${money(netWorth)}</strong><b>${escapeHtml(rank.title)}</b></div>
              <div class="finance-summary"><div><span>Prestige points</span><strong>${state.prestige}</strong></div><div><span>Next milestone</span><strong>${rank.next ? money(rank.next) : "Top rank"}</strong></div></div>
              <p class="muted">Your net worth includes cash, businesses, property, investments and luxury assets, minus debt. New milestones unlock as your empire grows. There is no fixed ending.</p>
            </section>
            <section class="panel expansion-panel">
              <div class="section-heading"><div><p class="eyebrow">PHASE 09 · CONTRACTS & REPUTATION</p><h2>Client contract board</h2></div><span class="tag">REP ${state.reputation}</span></div>
              <p class="muted">Complete client objectives to earn cash and reputation. Your contract board refreshes after all three deals are claimed.</p>
              ${state.contracts.map((contract) => {
                const progress = contractProgress(state, contract);
                const percent = Math.min(100, Math.round(progress / contract.target * 100));
                return `<article class="contract-card"><div class="contract-heading"><strong>${escapeHtml(contract.title)}</strong><b>${money(contract.reward)}</b></div><p>${escapeHtml(contract.description)}</p><div class="progress-label"><span>Progress</span><span>${Math.min(progress, contract.target).toLocaleString()} / ${contract.target.toLocaleString()}</span></div><div class="progress"><i style="width:${percent}%"></i></div><button class="secondary contract-claim" data-action="contract" data-id="${contract.id}" ${contract.claimed || progress < contract.target ? "disabled" : ""}>${contract.claimed ? "Claimed" : progress >= contract.target ? "Claim reward" : "In progress"}</button></article>`;
              }).join("")}
            </section>

            <section class="panel expansion-panel">
              <div class="section-heading"><div><p class="eyebrow">PHASE 10 · EMPIRE HEADQUARTERS</p><h2>Command centre</h2></div><span class="tag">LEVEL ${state.headquartersLevel}/3</span></div>
              <div class="empire-score"><span>COMPANY-WIDE EFFICIENCY</span><strong>+${state.headquartersLevel * 5}%</strong><b>${state.headquartersLevel === 3 ? "Global headquarters" : state.headquartersLevel === 2 ? "Regional headquarters" : state.headquartersLevel === 1 ? "City headquarters" : "Starter office"}</b></div>
              <div class="finance-summary"><div><span>Company reputation</span><strong>${state.reputation}</strong></div><div><span>Achievements unlocked</span><strong>${state.achievements.length}/6</strong></div></div>
              <p class="muted">Upgrade your headquarters to improve the daily profit generated by every business location. Contracts and achievements increase your reputation.</p>
              <button class="buy-button hq-upgrade" data-action="hq" ${state.headquartersLevel >= 3 || state.cash < headquartersUpgradeCost(state.headquartersLevel) ? "disabled" : ""}>${state.headquartersLevel >= 3 ? "Headquarters fully upgraded" : `Upgrade headquarters · ${money(headquartersUpgradeCost(state.headquartersLevel))}`}</button>
              <div class="achievement-list"><strong class="achievement-title">Company achievements</strong>
                ${state.achievements.length ? state.achievements.map((id) => `<span class="achievement-chip">✦ ${escapeHtml(achievementTitle(id))}</span>`).join("") : `<p class="muted">Your first achievement is waiting. Start building your company.</p>`}
              </div>
            </section>
            <section class="panel">
              <div class="section-heading"><div><p class="eyebrow">THE WORLD MOVES</p><h2>Daily report</h2></div><span class="tag">LIVE LEDGER</span></div>
              <div class="ledger">${state.log.map((line) => `<p><span>›</span>${escapeHtml(line)}</p>`).join("")}</div>
            </section>
          </div>

          <aside class="side-column">
            <section class="advance-card">
              <p class="eyebrow">YOUR NEXT MOVE</p><h2>Ready for<br>another day?</h2><p>Collect your salary, cover living costs and let your businesses work.</p>
              <button class="primary" data-action="advance">Advance one day <span>→</span></button>
              <small>Autosaves after every action</small>
            </section>
            <section class="panel market-panel">
              <p class="eyebrow">AVAILABLE OPPORTUNITIES</p><h2>Start a business</h2>
              ${BUSINESS_CATALOG.map((item) => {
                const ownedAlready = state.businesses.some((business) => business.id === item.id);
                return `<article class="market-item"><div class="market-top"><div><strong>${item.name}</strong><span>${item.kind}</span></div><b>${money(item.purchaseCost)}</b></div><div class="market-metrics"><span>Daily revenue <b>${money(item.revenue)}</b></span><span>Est. daily net <b class="${item.revenue - item.supplies - item.wages >= 0 ? "positive" : "negative"}">+${money(item.revenue - item.supplies - item.wages)}</b></span></div><button class="buy-button" data-action="buy" data-id="${item.id}" ${ownedAlready || state.cash < item.purchaseCost ? "disabled" : ""}>${ownedAlready ? "Already owned" : state.cash < item.purchaseCost ? "Not enough cash" : "Acquire business"}</button></article>`;
              }).join("")}
            </section>
            <section class="cost-note"><span>ⓘ</span><p><b>Plan ahead.</b> Your living costs are $65 every day. Business revenue is not the same as profit—supplies and staff wages are deducted.</p></section>
          </aside>
        </section>
      </main>
      <footer><span>PROJECT EMPIRE</span><span>Build your future, one day at a time.</span></footer>
      <div class="toast" role="status" aria-live="polite">${escapeHtml(notice)}</div>
    </div>`;
}

root.addEventListener("click", (event) => {
  const target = (event.target as HTMLElement).closest<HTMLButtonElement>("button[data-action]");
  if (!target || target.disabled) return;
  const action = target.dataset.action;
  const id = target.dataset.id;
  let result: { ok: boolean; message: string };
  if (action === "advance") result = advanceDay(state);
  else if (action === "buy" && id) result = buyBusiness(state, id);
  else if (action === "upgrade" && id) result = upgradeBusiness(state, id);
  else if (action === "hire" && id) result = hireEmployee(state, id);
  else if (action === "branch" && id) result = openBranch(state, id);
  else if (action === "property" && id) result = buyProperty(state, id);
  else if (action === "invest" && id) result = buyShares(state, id, 1);
  else if (action === "sell" && id) result = sellShares(state, id, 1);
  else if (action === "loan") result = takeLoan(state, Number(target.dataset.amount));
  else if (action === "repay") result = repayLoan(state, Number(target.dataset.amount));
  else if (action === "luxury" && id) result = buyLuxury(state, id);
  else if (action === "contract" && id) result = claimContract(state, id);
  else if (action === "hq") result = upgradeHeadquarters(state);
  else return;
  notice = result.message;
  if (result.ok) refreshAchievements(state);
  persist();
  render();
});

render();