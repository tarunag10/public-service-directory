import {
  routes,
  sectors,
  currentGuidance,
  findEscalationRoutes,
  buildActionPlan,
  loadSavedActionPlans,
  saveActionPlan,
  clearSavedActionPlans,
  buildEscalationChecklist,
  buildEscalationReadinessReport,
  buildEscalationHandoffPack,
  buildEscalationContactLog,
} from './directory.js';
import { initTheme } from './theme.js';
import { addWorkingDays, createIcsEvent } from './calendar.js';
import { escapeHtml, formatSavedAt, safeHref } from './html.js';

const input = document.querySelector('#query');
const sectorSelect = document.querySelector('#sector');
const sectorChips = document.querySelector('#sector-chips');
const results = document.querySelector('#results');
const resultCount = document.querySelector('#result-count');
const copyStatus = document.querySelector('#copy-status');
const reset = document.querySelector('#reset');
const savedPlans = document.querySelector('#saved-plans');
const currentGuidanceMount = document.querySelector('#current-guidance');

let currentPlan = null;

sectorSelect.innerHTML = '<option value="">All sectors</option>' + sectors
  .map((sector) => `<option value="${escapeHtml(sector)}">${escapeHtml(sector)}</option>`)
  .join('');

function renderSectorChips() {
  if (!sectorChips) return;
  sectorChips.innerHTML = sectors
    .map((sector) => `<button type="button" class="chip" data-sector="${escapeHtml(sector)}" aria-pressed="false">${escapeHtml(sector)}</button>`)
    .join('');
  sectorChips.addEventListener('click', (event) => {
    const chip = event.target.closest?.('[data-sector]');
    if (!chip) return;
    const sector = chip.getAttribute('data-sector');
    sectorSelect.value = sectorSelect.value === sector ? '' : sector;
    update();
    writeUrlState();
  });
}

function syncSectorChips() {
  if (!sectorChips) return;
  const active = sectorSelect.value;
  for (const chip of sectorChips.querySelectorAll('[data-sector]')) {
    chip.setAttribute('aria-pressed', String(chip.getAttribute('data-sector') === active));
  }
}

function renderEvidence(items) {
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
}

function renderActionPlan(plan) {
  const checklist = buildEscalationChecklist(plan);
  const report = buildEscalationReadinessReport(plan);
  return `<article class="card action-plan">
    <p class="tag">${escapeHtml(plan.sector)}</p>
    <h2>Action plan: ${escapeHtml(plan.routeName)}</h2>
    <p><strong>First step:</strong> ${escapeHtml(plan.firstStep)}</p>
    <div>
      <strong>Evidence to gather</strong>
      <ul>${renderEvidence(plan.evidenceToGather)}</ul>
    </div>
    <p><strong>Escalation path:</strong> ${escapeHtml(plan.escalationPath)}</p>
    ${plan.currentNote ? `<p><strong>Current note:</strong> ${escapeHtml(plan.currentNote)}</p>` : ''}
    <a class="button" href="${escapeHtml(safeHref(plan.officialUrl))}" rel="noopener noreferrer">Open official route</a>
    <button id="save-plan" type="button" class="secondary">Save plan locally</button>
    <div class="checklist-tools">
      <h3>Escalation checklist</h3>
      <textarea id="checklist" readonly aria-label="Escalation checklist text">${escapeHtml(checklist)}</textarea>
      <button id="copy-checklist" type="button" class="secondary">Copy checklist</button>
      <button id="print-checklist" type="button" class="secondary">Print checklist</button>
    </div>
    <div class="checklist-tools">
      <h3>Readiness report: ${report.readinessScore}%</h3>
      <p>Status: ${escapeHtml(report.status.replace('-', ' '))}</p>
      <textarea id="readiness-report" readonly aria-label="Readiness report markdown">${escapeHtml(report.markdown)}</textarea>
      <button id="copy-readiness-report" type="button" class="secondary">Copy readiness report</button>
      <button id="copy-contact-log" type="button" class="secondary">Copy contact log</button>
      <button id="copy-handoff-pack" type="button" class="secondary">Copy handoff pack</button>
    </div>
    <ol class="escalation-timeline" aria-label="Escalation journey">
      <li><span class="step-dot" aria-hidden="true"></span>${escapeHtml(plan.firstStep || 'Start the organisation complaint process')}</li>
      <li><span class="step-dot" aria-hidden="true"></span>${escapeHtml(plan.escalationPath || 'Escalate to the relevant ombudsman or regulator')}</li>
      <li><span class="step-dot" aria-hidden="true"></span>Keep evidence and await the final decision</li>
    </ol>
    <button id="add-escalation-deadline" type="button" class="secondary">Add 8-week reminder to calendar</button>
  </article>`;
}

function renderRoute(route) {
  return `<article class="card">
    <p class="tag">${escapeHtml(route.sector)}</p>
    <h3>${escapeHtml(route.name)}</h3>
    <p><strong>First step:</strong> ${escapeHtml(route.firstStep)}</p>
    <p><strong>Next:</strong> ${escapeHtml(route.nextStep)}</p>
    ${route.currentNote ? `<p><strong>Current note:</strong> ${escapeHtml(route.currentNote)}</p>` : ''}
    <div>
      <strong>Evidence to keep</strong>
      <ul>${renderEvidence(route.evidence)}</ul>
    </div>
    <p class="keywords"><strong>Keywords:</strong> ${escapeHtml(route.keywords.join(', '))}</p>
    <a class="button secondary" href="${escapeHtml(safeHref(route.officialUrl))}" rel="noopener noreferrer">Official route</a>
  </article>`;
}

function renderCurrentGuidance() {
  currentGuidanceMount.innerHTML = currentGuidance.map((item) => `<article class="card">
    <h3>${escapeHtml(item.title)}</h3>
    <p>${escapeHtml(item.detail)}</p>
    <a href="${escapeHtml(safeHref(item.url))}" rel="noopener noreferrer">${escapeHtml(item.source)}</a>
  </article>`).join('');
}

function renderSavedPlans() {
  const plans = loadSavedActionPlans();
  savedPlans.innerHTML = `<h2>Saved plans</h2>
    ${plans.length
    ? `<ul>${plans.map((plan) => `<li><strong>${escapeHtml(plan.routeName)}</strong><br><span>${escapeHtml(formatSavedAt(plan.savedAt))}</span></li>`).join('')}</ul>
      <button id="clear-saved-plans" type="button" class="secondary">Clear saved plans</button>`
    : '<p>No saved plans yet.</p>'}`;

  const clear = document.querySelector('#clear-saved-plans');
  if (clear) {
    clear.addEventListener('click', () => {
      clearSavedActionPlans();
      renderSavedPlans();
      setStatus('Saved plans cleared.');
    });
  }
}

function setStatus(message) {
  if (copyStatus) copyStatus.textContent = message;
}

async function copyText(value) {
  const text = String(value ?? '');
  const clipboard = typeof navigator !== 'undefined' ? navigator.clipboard : undefined;
  if (clipboard && typeof clipboard.writeText === 'function') {
    try {
      await clipboard.writeText(text);
      return true;
    } catch {
      /* permission denied or insecure context: fall through to the legacy path */
    }
  }
  try {
    if (typeof document.execCommand !== 'function') return false;
    const fallback = document.createElement('textarea');
    fallback.className = 'copy-fallback';
    fallback.value = text;
    fallback.setAttribute('readonly', '');
    document.body.append(fallback);
    fallback.focus();
    fallback.select();
    const copied = document.execCommand('copy');
    fallback.remove();
    return copied === true;
  } catch {
    return false;
  }
}

async function copyWithStatus(buildText, label) {
  const ok = await copyText(buildText());
  setStatus(ok
    ? `Copied ${label} to the clipboard.`
    : `Could not copy the ${label}. Select the text and copy it manually.`);
}

function bindPlanControls() {
  const save = document.querySelector('#save-plan');
  if (save) {
    save.addEventListener('click', () => {
      const saved = saveActionPlan(currentPlan);
      const savedOk = saved.some((plan) => plan.routeName === currentPlan.routeName && plan.sector === currentPlan.sector);
      renderSavedPlans();
      setStatus(savedOk ? 'Plan saved locally.' : 'Could not save the plan: browser storage is unavailable.');
    });
  }

  const copyChecklist = document.querySelector('#copy-checklist');
  if (copyChecklist) copyChecklist.addEventListener('click', () => copyWithStatus(() => buildEscalationChecklist(currentPlan), 'checklist'));

  const printChecklist = document.querySelector('#print-checklist');
  if (printChecklist) printChecklist.addEventListener('click', () => window.print());

  const copyReadinessReport = document.querySelector('#copy-readiness-report');
  if (copyReadinessReport) {
    copyReadinessReport.addEventListener('click', () => copyWithStatus(() => buildEscalationReadinessReport(currentPlan).markdown, 'readiness report'));
  }

  const copyHandoffPack = document.querySelector('#copy-handoff-pack');
  if (copyHandoffPack) {
    copyHandoffPack.addEventListener('click', () => copyWithStatus(() => buildEscalationHandoffPack(currentPlan).markdown, 'handoff pack'));
  }

  const copyContactLog = document.querySelector('#copy-contact-log');
  if (copyContactLog) {
    copyContactLog.addEventListener('click', () => copyWithStatus(() => buildEscalationContactLog(currentPlan).markdown, 'contact log'));
  }

  const addDeadline = document.querySelector('#add-escalation-deadline');
  if (addDeadline) {
    addDeadline.addEventListener('click', () => {
      const today = new Date();
      const start = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
      const due = addWorkingDays(start, 40);
      const ics = due && createIcsEvent({
        title: `Escalation follow-up: ${currentPlan?.routeName || 'complaint'}`,
        date: due,
        description: 'Most ombudsman routes allow escalation around 8 weeks after the first complaint.',
        uid: `oauk-escalation-${due}`
      });
      if (!ics) {
        setStatus('Could not build the calendar reminder.');
        return;
      }
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'escalation-reminder.ics';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
      setStatus('Calendar reminder downloaded.');
    });
  }
}

function updateResultCount(shown) {
  const total = routes.length;
  if (shown === 0) {
    resultCount.textContent = `No routes matched. Showing 0 of ${total} routes.`;
  } else if (shown === total) {
    resultCount.textContent = `Showing all ${total} routes.`;
  } else {
    resultCount.textContent = `Showing ${shown} of ${total} routes.`;
  }
}

function update() {
  const hits = findEscalationRoutes(input.value, { sector: sectorSelect.value });
  currentPlan = buildActionPlan(input.value, { sector: sectorSelect.value });
  results.innerHTML = hits.length
    ? renderActionPlan(currentPlan) + '<h2 class="results-heading">Matching routes</h2>' + hits.map(renderRoute).join('')
    : '<article class="card"><h2>No direct match yet</h2><p>Try a sector filter or words like council, bank, rail, energy, broadband, data, care, university, housing, or consumer refund.</p></article>';

  updateResultCount(hits.length);
  syncSectorChips();
  bindPlanControls();
}

function readUrlState() {
  const params = new URLSearchParams(window.location.search);
  return { q: params.get('q'), sector: params.get('sector') };
}

function applyUrlState() {
  const { q, sector } = readUrlState();
  if (q !== null) input.value = q;
  if (sector !== null && (sector === '' || sectors.includes(sector))) sectorSelect.value = sector;
}

function writeUrlState() {
  try {
    const params = new URLSearchParams();
    const query = input.value.trim();
    if (query) params.set('q', query);
    if (sectorSelect.value) params.set('sector', sectorSelect.value);
    const search = params.toString();
    const next = `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', next);
  } catch {
    /* history may be unavailable (file:// or sandboxed frames) */
  }
}

reset.addEventListener('click', () => {
  input.value = '';
  sectorSelect.value = '';
  update();
  writeUrlState();
  input.focus();
});

input.addEventListener('input', () => {
  update();
  writeUrlState();
});

sectorSelect.addEventListener('change', () => {
  update();
  writeUrlState();
});

window.addEventListener('popstate', () => {
  applyUrlState();
  update();
});

renderSectorChips();
renderSavedPlans();
renderCurrentGuidance();
applyUrlState();
update();

initTheme('#theme-toggle');

const navToggle = document.querySelector('.nav-toggle');
const primaryNav = document.querySelector('#primary-nav');
navToggle?.addEventListener('click', () => {
  const open = navToggle.getAttribute('aria-expanded') !== 'true';
  navToggle.setAttribute('aria-expanded', String(open));
  primaryNav?.classList.toggle('is-open', open);
});
