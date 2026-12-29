import { loadCatalogue } from './catalogue.js';
import { createPlanner } from './planner.js';
import { createLocalStore } from './store.js';
import { addDays, brusselsToday, mondayOf, parseDate, formatLong } from './week.js';
import { addSheetView, changeSheetView, detailView, moveSheetView, weekView } from './view.js';

const app = document.getElementById('app');
const live = document.getElementById('live');
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// `?today=YYYY-MM-DD` replaces the device clock, so a reviewer can open any week without changing the system date.
const override = new URLSearchParams(location.search).get('today');
const today = parseDate(override) ? override : brusselsToday();

// How long the Undo message stays after a removal (Ruling in the story 2.2 result file).
const UNDO_MS = 8000;

const ui = { monday: mondayOf(today), sheet: null, detailId: null, change: null, newMealId: null, loading: true, opener: null, focusTarget: null, undo: null };
let recipes = [];
let planner = null;
let toastTimer = null;

/** A selector that finds the same control again after the screen is rebuilt. */
function focusKey(el) {
  if (!el || el === document.body) return null;
  if (el.id) return `#${el.id}`;
  for (const attr of ['data-add', 'data-open', 'data-pick', 'data-recipe', 'data-change', 'data-movepick']) {
    if (el.hasAttribute?.(attr)) return `[${attr}="${CSS.escape(el.getAttribute(attr))}"]`;
  }
  return null;
}

function render() {
  // A meal can vanish while a sheet is open (removed in another tab): close the sheet instead of failing.
  if (planner && ui.change && !planner.find(ui.change.mealId)) ui.change = null;
  if (planner && ui.detailId && !planner.find(ui.detailId)) ui.detailId = null;
  const meals = planner ? planner.mealsOfWeek(ui.monday) : [];
  const sheetOpen = Boolean(ui.sheet || ui.detailId || ui.change);
  let html = `<div id="week"${sheetOpen ? ' inert' : ''}>${weekView({ monday: ui.monday, today, meals, recipes, loading: ui.loading, newMealId: ui.newMealId })}</div>`;
  if (ui.sheet) {
    html += addSheetView({ monday: ui.monday, sheet: ui.sheet, recipes, plannedOnDay: planner.mealsOnDay(ui.sheet.date).map((m) => m.recipeId) });
  }
  if (ui.detailId) {
    const meal = planner.find(ui.detailId);
    html += detailView({ meal, recipe: recipes.find((r) => r.id === meal.recipeId) ?? null });
  }
  if (ui.change) {
    const meal = planner.find(ui.change.mealId);
    const recipe = recipes.find((r) => r.id === meal.recipeId) ?? null;
    html += ui.change.mode === 'move'
      ? moveSheetView({ meal, recipe, move: ui.change })
      : changeSheetView({ meal, recipe, error: ui.change.error });
  }
  const keep = focusKey(document.activeElement);
  const scroll = app.querySelector('.sheetbody')?.scrollTop ?? 0;
  app.innerHTML = html;
  const body = app.querySelector('.sheetbody');
  if (body) body.scrollTop = scroll;
  const target = ui.focusTarget ?? keep;
  ui.focusTarget = null;
  if (target) document.querySelector(target)?.focus();
}

function showToast(text, { undo = null, ms = 3500 } = {}) {
  live.innerHTML = `<span>${esc(text)}</span>${undo ? '<button class="undo" id="undo">Undo</button>' : ''}`;
  ui.undo = undo;
  ui.toastMs = ms;
  startToastTimer();
}

function startToastTimer() {
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    // Focus inside the Undo message holds it: check again later instead of taking it away.
    if (ui.undo && live.contains(document.activeElement)) { startToastTimer(); return; }
    clearToast();
    ui.newMealId = null;
    if (!ui.sheet && !ui.detailId && !ui.change) render();
  }, ui.toastMs);
}

/** Stepping between weeks clears an old message but keeps a pending Undo until it runs out (Ruling: Undo survives leaving the week). */
function keepUndoOnly() {
  if (!ui.undo) clearToast();
}

function clearToast() {
  live.textContent = '';
  ui.undo = null;
}

function openSheet(trigger, patch) {
  ui.opener = focusKey(trigger);
  Object.assign(ui, patch);
  ui.focusTarget = ui.sheet ? '#closesheet' : ui.change ? '#closechange' : '#closedetail';
  clearToast();
  render();
}

function closeSheet() {
  ui.sheet = null;
  ui.detailId = null;
  ui.change = null;
  ui.focusTarget = ui.opener;
  render();
}

app.addEventListener('click', (event) => {
  const el = event.target.closest('button');
  if (!el) return;
  if (el.id === 'prev') { ui.monday = addDays(ui.monday, -7); keepUndoOnly(); render(); }
  else if (el.id === 'next') { ui.monday = addDays(ui.monday, 7); keepUndoOnly(); render(); }
  else if (el.id === 'gotoday') { ui.monday = mondayOf(today); render(); }
  else if (el.dataset.add) openSheet(el, { sheet: { date: el.dataset.add, recipeId: null, saving: false, error: '' } });
  else if (el.dataset.open) openSheet(el, { detailId: el.dataset.open });
  else if (el.dataset.change) openSheet(el, { change: { mealId: el.dataset.change, mode: 'menu', error: '' } });
  else if (el.id === 'startmove') startMove();
  else if (el.dataset.movepick) { ui.change.date = el.dataset.movepick; ui.change.error = ''; render(); }
  else if (el.id === 'confirmmove') confirmMove();
  else if (el.id === 'removemeal') removeMeal();
  else if (el.id === 'closesheet' || el.id === 'closedetail' || el.id === 'closedetail2' || el.id === 'closechange' || el.id === 'closemove') closeSheet();
  else if (el.dataset.pick) { ui.sheet.date = el.dataset.pick; ui.sheet.error = ''; render(); }
  else if (el.dataset.recipe) { ui.sheet.recipeId = el.dataset.recipe; ui.sheet.error = ''; render(); }
  else if (el.id === 'confirm') confirm();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && (ui.sheet || ui.detailId || ui.change)) closeSheet();
});

// The message waits while the customer points at it (and, see startToastTimer, while it has focus), then starts its time again.
live.addEventListener('mouseenter', () => { if (ui.undo) clearTimeout(toastTimer); });
live.addEventListener('mouseleave', () => { if (ui.undo) startToastTimer(); });

live.addEventListener('click', (event) => {
  if (event.target.id === 'undo') undoRemoval();
});

function confirm() {
  const { sheet } = ui;
  if (!sheet || sheet.saving || !sheet.recipeId) return;
  sheet.saving = true;
  render();
  // The save runs after the button shows "Saving…" so a second press cannot start a second save.
  setTimeout(() => {
    const result = planner.schedule({ date: sheet.date, recipeId: sheet.recipeId }, ui.monday);
    if (!result.ok) {
      sheet.saving = false;
      sheet.error = result.message;
      ui.focusTarget = '#confirm';
      render();
      return;
    }
    ui.sheet = null;
    ui.newMealId = result.meal.id;
    ui.focusTarget = `[data-add="${result.meal.date}"]`;
    showToast(`Added to ${formatLong(result.meal.date)}.`);
    render();
  }, 0);
}

/** The meal was removed or moved elsewhere (another tab): close the sheet and show the real plan. */
function mealGone(message) {
  ui.change = null;
  showToast(message);
  render();
}

function startMove() {
  const meal = planner.find(ui.change.mealId);
  ui.change = { mealId: meal.id, mode: 'move', date: meal.date, saving: false, error: '' };
  ui.focusTarget = '#closemove';
  render();
}

function confirmMove() {
  const change = ui.change;
  if (!change || change.saving || change.date === planner.find(change.mealId).date) return;
  change.saving = true;
  render();
  setTimeout(() => {
    const result = planner.move(change.mealId, change.date);
    if (!result.ok) {
      if (result.code === 'unknown-meal') return mealGone(result.message);
      change.saving = false;
      change.error = result.message;
      ui.focusTarget = '#confirmmove';
      render();
      return;
    }
    ui.change = null;
    ui.newMealId = result.meal.id;
    ui.focusTarget = `[data-change="${result.meal.id}"]`;
    showToast(`Moved to ${formatLong(result.meal.date)}.`);
    render();
  }, 0);
}

function removeMeal() {
  const result = planner.remove(ui.change.mealId);
  if (!result.ok) {
    if (result.code === 'unknown-meal') return mealGone(result.message);
    ui.change.error = result.message;
    ui.focusTarget = '#removemeal';
    render();
    return;
  }
  const { meal, index } = result;
  const recipe = recipes.find((r) => r.id === meal.recipeId);
  ui.change = null;
  ui.focusTarget = '#undo'; // keyboard and screen-reader users land on Undo, not at the end of the page
  showToast(`Removed ${recipe ? recipe.name : 'the meal'} from ${formatLong(meal.date)}.`, { undo: { meal, index }, ms: UNDO_MS });
  render();
}

function undoRemoval() {
  const pending = ui.undo;
  if (!pending) return;
  const result = planner.restore(pending.meal, pending.index);
  if (!result.ok) {
    // Keep Undo available for the rest of its time and say why nothing changed.
    const text = live.querySelector('span');
    text.textContent = result.message;
    return;
  }
  const recipe = recipes.find((r) => r.id === pending.meal.recipeId);
  ui.newMealId = pending.meal.id;
  ui.focusTarget = `[data-add="${pending.meal.date}"]`;
  showToast(`Restored ${recipe ? recipe.name : 'the meal'} to ${formatLong(pending.meal.date)}.`);
  render();
}

async function start() {
  render();
  try {
    recipes = await loadCatalogue('./catalogue');
    planner = createPlanner({ catalogue: recipes, store: createLocalStore() });
  } catch {
    app.innerHTML = '<div class="app-error" role="alert"><h1>Plan my week</h1><p>We couldn\'t load the recipes. Reload the page to try again.</p></div>';
    return;
  }
  ui.loading = false;
  render();
}

start();

// Installable and offline: register the service worker (needs https or localhost; skipped elsewhere).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
}
