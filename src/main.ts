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
let activeScreen: "city" | "business" | "finance" | "empire" = "city";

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

function cityScene(current: GameState): string {
 const owned = new Set(current.businesses.map((b) => b.id));
 const spots = [{id:"coffee-cart",x:18,y:66,icon:"☕"},{id:"corner-store",x:50,y:53,icon:"▦"},{id:"design-studio",x:79,y:66,icon:"✦"}];
 return `
 <section class="city-game">
  <div class="city-game-head"><div><p class="eyebrow">LIVE CITY · DAY ${current.day}</p><h2>Welcome to <span>New Crest</span></h2><p>Tap a glowing pin to build your empire.</p></div><div class="city-weather">☀ 24°<small>Clear skies</small></div></div>
  <div class="city-viewport">
   <svg class="city-map" viewBox="0 0 900 430" role="img" aria-label="Isometric city with shops, offices, roads and moving traffic">
    <defs><linearGradient id="grass" x2="1" y2="1"><stop stop-color="#b2ce87"/><stop offset="1" stop-color="#4c8a70"/></linearGradient><linearGradient id="glass" x2="1" y2="1"><stop stop-color="#9bd9dc"/><stop offset="1" stop-color="#376b85"/></linearGradient><linearGradient id="wall" x2="1" y2="1"><stop stop-color="#f2c58d"/><stop offset="1" stop-color="#b56e4d"/></linearGradient></defs>
    <rect width="900" height="430" fill="url(#grass)"/><path d="M-30 265L310 65L950 300L610 500Z" fill="#3d505d"/><path d="M-30 265L610 500M310 65L950 300" stroke="#d8d8c1" stroke-width="3" stroke-dasharray="22 20"/>
    <g opacity=".25" fill="#31596a"><path d="M30 0h80v150H30zM125 0h65v120h-65zM720 0h90v140h-90zM825 0h60v110h-60z"/></g>
    <g><path d="M105 95l85-43 83 38-83 45z" fill="#d8e6e2"/><path d="M105 95l85 40v145l-85-42z" fill="#547d91"/><path d="M190 135l83-45v145l-83 45z" fill="#304d68"/><path d="M122 113l50 24v24l-50-24zm0 48l50 24v24l-50-24zm80-19l53-29v23l-53 29zm0 43l53-29v23l-53 29z" fill="url(#glass)"/><text x="190" y="82" text-anchor="middle" fill="white" font-size="12" font-weight="bold">OFFICES</text></g>
    <g><path d="M350 190l90-47 92 42-90 49z" fill="#f4d5a6"/><path d="M350 190l92 44v110l-92-45z" fill="url(#wall)"/><path d="M442 234l90-49v111l-90 48z" fill="#955d4d"/><path d="M367 209l59 29v52l-59-29z" fill="#a7d9d4"/><path d="M456 247l58-32v51l-58 32z" fill="#b9e4df"/><path d="M350 190l90-47 92 42-90 49z" fill="#d96c50"/><text x="443" y="188" text-anchor="middle" fill="white" font-size="12" font-weight="bold">MARKET</text></g>
    <g><path d="M625 260l72-37 76 34-73 39z" fill="#f7dcb0"/><path d="M625 260l75 36v88l-75-38z" fill="#c17b59"/><path d="M700 296l73-39v88l-73 39z" fill="#87594e"/><path d="M640 275l45 22v40l-45-22z" fill="#a8dbd6"/><path d="M714 304l45-25v39l-45 25z" fill="#b8e1dc"/><text x="700" y="258" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold">CAFE</text></g>
    <g fill="#347453"><circle cx="70" cy="190" r="27"/><circle cx="52" cy="204" r="17"/><circle cx="88" cy="207" r="18"/><circle cx="825" cy="140" r="28"/><circle cx="806" cy="155" r="17"/><circle cx="844" cy="158" r="18"/></g><g stroke="#76523a" stroke-width="9"><path d="M70 210v42M825 160v42"/></g>
    <g class="city-car"><path d="M0 0l28-14 31 14-29 16z" fill="#efbd4e"/><path d="M0 0v12l30 15V16z" fill="#b97938"/><path d="M30 16v11l29-13V0z" fill="#945b31"/><path d="M9-2l18-9 20 9-18 10z" fill="#bce5e6"/></g>
    <g class="city-car car-two"><path d="M0 0l24-12 27 12-25 14z" fill="#e5edf0"/><path d="M0 0v10l26 14V14z" fill="#728e9c"/><path d="M26 14v10l25-12V0z" fill="#526b7d"/></g>
   </svg>
   <div class="city-location-label label-office">🏢 BUSINESS DISTRICT</div><div class="city-location-label label-market">🛍️ MARKET STREET</div><div class="city-location-label label-cafe">☕ RIVERSIDE</div>
   <div class="city-map-hud"><span><i></i> CITY ACTIVE</span><span>${current.businesses.length} BUSINESSES</span><span>${current.properties.length} PROPERTIES</span></div>
   <div class="city-hotspots">${spots.map((s) => `<button class="city-hotspot ${owned.has(s.id) ? "is-owned" : ""}" style="left:${s.x}%;top:${s.y}%" data-action="buy" data-id="${s.id}" ${owned.has(s.id) ? "disabled" : ""}><span>${s.icon}</span><b>${owned.has(s.id) ? "OWNED" : "＋"}</b></button>`).join("")}</div>
  </div>
  <div class="city-legend"><span><i class="legend-owned"></i> Owned locations</span><span><i class="legend-open"></i> Available businesses</span><span class="city-tip">Tap a pin to acquire a location</span></div>
 </section>`;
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

        ${cityScene(state)}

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
      <nav class="game-nav" aria-label="Game navigation">
        <button data-screen="city" class="active"><span>⌂</span>City</button>
        <button data-screen="business"><span>▤</span>Business</button>
        <button data-screen="finance"><span>◈</span>Finance</button>
        <button data-screen="empire"><span>♛</span>Empire</button>
      </nav>
      <footer><span>PROJECT EMPIRE</span><span>Build your future, one day at a time.</span></footer>
      <div class="toast" role="status" aria-live="polite">${escapeHtml(notice)}</div>
    </div>`;
  applyScreen();
}

function applyScreen(): void {
  const rootElement = root!;
  const city = rootElement.querySelector(".city-game");
  const stats = rootElement.querySelector(".stats-grid");
  const hero = rootElement.querySelector(".hero");
  const columns = rootElement.querySelector(".columns");
  const panels = Array.from(rootElement.querySelectorAll<HTMLElement>(".main-column > .panel"));
  const side = rootElement.querySelector<HTMLElement>(".side-column");
  const advance = side?.querySelector(".advance-card");
  const market = side?.querySelector(".market-panel");
  const show = (element: Element | null | undefined, visible: boolean) => { if (element) (element as HTMLElement).hidden = !visible; };
  const panelScreen = (panel: HTMLElement): string => {
    const title = panel.querySelector("h2")?.textContent?.toLowerCase() ?? "";
    if (title.includes("day job") || title.includes("business")) return "business";
    if (title.includes("property") || title.includes("loans") || title.includes("market exchange") || title.includes("live the success")) return "finance";
    return "empire";
  };
  show(city, activeScreen === "city");
  show(hero, activeScreen === "city");
  show(stats, activeScreen === "city" || activeScreen === "business" || activeScreen === "finance");
  show(columns, activeScreen !== "city");
  panels.forEach((panel) => show(panel, panelScreen(panel) === activeScreen));
  show(side, activeScreen === "business");
  show(advance, activeScreen === "city" || activeScreen === "business");
  show(market, activeScreen === "business");
  rootElement.querySelectorAll<HTMLButtonElement>("[data-screen]").forEach((button) => {
    const selected = button.dataset.screen === activeScreen;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-current", selected ? "page" : "false");
  });
}

root.addEventListener("click", (event) => {
  const screenButton = (event.target as HTMLElement).closest<HTMLButtonElement>("button[data-screen]");
  if (screenButton?.dataset.screen) {
    activeScreen = screenButton.dataset.screen as typeof activeScreen;
    applyScreen();
    return;
  }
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