import "./style.css";
import { advanceDay, buyBusiness, dailyBusinessProfit, hireEmployee, upgradeBusiness, upgradeCost } from "./economy";
import { BUSINESS_CATALOG, type GameState } from "./model";
import { loadGame, saveGame } from "./save";

const root = document.querySelector<HTMLDivElement>("#app");
if (!root) throw new Error("App root was not found.");

let state: GameState = loadGame();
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
  const owned = state.businesses.reduce((sum, business) => sum + dailyBusinessProfit(business), 0);
  const dailyNet = state.job.salary + owned - 65;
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
          <article class="stat-card"><span>DAILY NET</span><strong class="${dailyNet >= 0 ? "positive" : "negative"}">${dailyNet >= 0 ? "+" : ""}${money(dailyNet)}</strong><small>After $65 living costs</small></article>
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
                  <div class="business-actions"><button class="secondary" data-action="hire" data-id="${business.id}">Hire team</button><button class="secondary" data-action="upgrade" data-id="${business.id}">Upgrade · ${money(upgradeCost(business))}</button></div>
                </article>`).join("") : `<div class="empty-state"><div class="empty-icon">＋</div><strong>Your empire is waiting.</strong><p>Buy your first business below and start earning beyond your salary.</p></div>`}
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
  else return;
  notice = result.message;
  persist();
  render();
});

render();