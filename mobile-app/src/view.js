// Screens as HTML strings (pure functions of state), following EXPERIENCE.md.
import { DAY_NAMES, formatLong, formatShort, isoWeek, mondayOf, weekDates } from './week.js';

export function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const nl = (text) => `<span lang="nl">${esc(text)}</span>`;

/** The "My week" screen. */
export function weekView({ monday, today, meals, recipes, loading, newMealId }) {
  const dates = weekDates(monday);
  const end = dates[6];
  const wk = isoWeek(monday);
  const onCurrentWeek = dates.includes(today);
  const byId = new Map(recipes.map((r) => [r.id, r]));

  const header = `
    <h1>Plan my week</h1>
    <p class="sub">Decide what to cook, then find it again.</p>
    <div class="weekbar">
      <button class="iconbtn" id="prev" aria-label="Previous week">‹</button>
      <div class="label"><strong>${formatShort(monday)} – ${formatShort(end)} ${end.slice(0, 4)}</strong><span>Week ${wk.week}, ${wk.year}</span></div>
      <button class="iconbtn" id="next" aria-label="Next week">›</button>
    </div>
    <div class="todayrow">${onCurrentWeek ? '' : '<button class="todaybtn" id="gotoday">Back to this week</button>'}</div>`;

  if (loading) {
    return `${header}<p class="summary" role="status">Loading your week…</p>${'<div class="skel"></div>'.repeat(5)}`;
  }

  const count = meals.length;
  const summary = count === 0 ? 'Nothing planned yet.' : `${count} ${count === 1 ? 'meal' : 'meals'} planned this week.`;
  const cards = dates.map((date, i) => {
    const dayMeals = meals.filter((m) => m.date === date);
    const rows = dayMeals.length
      ? dayMeals.map((m) => mealRow(m, byId.get(m.recipeId), m.id === newMealId)).join('')
      : '<p class="empty">No meal yet</p>';
    const isToday = date === today;
    return `
      <section class="day${isToday ? ' today' : ''}" aria-label="${formatLong(date)}" data-date="${date}">
        <div class="dayhead">
          <div><span class="dayname">${DAY_NAMES[i]}</span><span class="daydate">${formatShort(date)}</span>${isToday ? '<span class="tag">Today</span>' : ''}</div>
          <button class="add" data-add="${date}" aria-label="Add a meal on ${formatLong(date)}">+ Add meal</button>
        </div>
        ${rows}
      </section>`;
  }).join('');

  return `${header}<p class="summary" role="status">${summary}</p>${cards}<p class="footnote">Your plan is kept on this device.</p>`;
}

function mealRow(meal, recipe, isNew) {
  const name = recipe ? recipe.name : 'Unknown recipe';
  const meta = recipe ? `${recipe.category} · ${recipe.yield}` : '';
  return `<div class="mealrow"><button class="meal${isNew ? ' new' : ''}" data-open="${esc(meal.id)}"><span>${nl(name)}<small>${nl(meta)}</small></span><span class="chev" aria-hidden="true">›</span></button><button class="changebtn" data-change="${esc(meal.id)}" aria-label="Change ${esc(name)} on ${formatLong(meal.date)}">⋯</button></div>`;
}

/** The "Add a meal" sheet. `sheet` is { date, recipeId, saving, error }. */
export function addSheetView({ monday, sheet, recipes, plannedOnDay }) {
  const chips = weekDates(monday).map((date, i) =>
    `<button class="chip" data-pick="${date}" aria-pressed="${date === sheet.date}">${DAY_NAMES[i].slice(0, 3)}<b>${Number(date.slice(8))}</b></button>`).join('');
  const rows = recipes.map((r) => {
    const already = plannedOnDay.includes(r.id) ? ' · already planned this day' : '';
    return `<li><button class="recipe" role="radio" aria-checked="${sheet.recipeId === r.id}" data-recipe="${esc(r.id)}">${nl(r.name)}<small>${nl(`${r.category} · ${r.yield}`)}${already}</small></button></li>`;
  }).join('');
  const label = sheet.saving ? 'Saving…' : sheet.recipeId ? `Add to ${formatLong(sheet.date)}` : 'Choose a recipe';
  const disabled = sheet.saving || !sheet.recipeId ? ' disabled' : '';
  return `
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Add a meal">
      <div class="sheethead"><button class="iconbtn" id="closesheet" aria-label="Close without saving">✕</button><h2>Add a meal</h2></div>
      <div class="sheetbody">
        ${sheet.error ? `<div class="err" role="alert">${esc(sheet.error)}</div>` : ''}
        <strong>Which day?</strong>
        <div class="chips" role="group" aria-label="Day of this week">${chips}</div>
        <p class="meta">${formatLong(sheet.date)}</p>
        <strong>Which recipe?</strong>
        <ul class="recipes" role="radiogroup" aria-label="Recipes">${rows}</ul>
      </div>
      <div class="sheetfoot"><button class="btn" id="confirm"${disabled}>${label}</button></div>
    </div>`;
}

/** The "Recipe details" sheet. `recipe` is null when the catalogue has no such recipe. */
export function detailView({ meal, recipe }) {
  if (!recipe) {
    return `
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Recipe details">
        <div class="sheethead"><button class="iconbtn" id="closedetail" aria-label="Back to my week">‹</button><h2>Recipe details</h2></div>
        <div class="sheetbody"><p class="err" role="alert">We couldn't load this recipe.</p><button class="btn ghost" id="closedetail2">Back</button></div>
      </div>`;
  }
  return `
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Recipe details">
      <div class="sheethead"><button class="iconbtn" id="closedetail" aria-label="Back to my week">‹</button><h2>${nl(recipe.name)}</h2></div>
      <div class="sheetbody detail">
        <p class="meta">Planned for ${formatLong(meal.date)}</p>
        <p class="meta">${nl(recipe.category)} · Serves ${nl(recipe.yield)}</p>
        <h3>Ingredients</h3><ul>${recipe.ingredients.map((i) => `<li>${nl(i)}</li>`).join('')}</ul>
        <h3>Preparation</h3><ol>${recipe.steps.map((s) => `<li>${nl(s)}</li>`).join('')}</ol>
        ${recipe.source ? `<h3>Source</h3><p class="src">${esc(recipe.source)}</p>` : ''}
      </div>
    </div>`;
}



/** The "Change meal" sheet: the two things a customer can do with a planned meal (E02-REQ-01, E02-REQ-05). */
export function changeSheetView({ meal, recipe, error }) {
  const name = recipe ? recipe.name : 'Unknown recipe';
  return `
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Change meal">
      <div class="sheethead"><button class="iconbtn" id="closechange" aria-label="Close without changing">✕</button><h2>${nl(name)}</h2></div>
      <div class="sheetbody">
        ${error ? `<div class="err" role="alert">${esc(error)}</div>` : ''}
        <p class="meta">Planned for ${formatLong(meal.date)}</p>
        <button class="btn" id="startmove">Move to another day</button>
        <button class="btn ghost danger" id="removemeal">Remove from plan</button>
      </div>
    </div>`;
}

/** The "Move meal" sheet: only the days of the meal's own week (E02-REQ-03). `move` is { date, saving, error }. */
export function moveSheetView({ meal, recipe, move }) {
  const name = recipe ? recipe.name : 'Unknown recipe';
  const chips = weekDates(mondayOf(meal.date)).map((date, i) => {
    const current = date === meal.date;
    return `<button class="chip" data-movepick="${date}" aria-pressed="${date === move.date}"${current ? ' aria-describedby="currentday"' : ''}>${DAY_NAMES[i].slice(0, 3)}<b>${Number(date.slice(8))}</b>${current ? '<small>now</small>' : ''}</button>`;
  }).join('');
  const unchanged = move.date === meal.date;
  const label = move.saving ? 'Moving…' : unchanged ? 'Choose another day' : `Move to ${formatLong(move.date)}`;
  return `
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Move meal">
      <div class="sheethead"><button class="iconbtn" id="closemove" aria-label="Close without moving">✕</button><h2>Move meal</h2></div>
      <div class="sheetbody">
        ${move.error ? `<div class="err" role="alert">${esc(move.error)}</div>` : ''}
        <p class="meta">${nl(name)}</p>
        <p class="meta" id="currentday">Now planned for ${formatLong(meal.date)}</p>
        <strong>Which day?</strong>
        <div class="chips" role="group" aria-label="Day of this week">${chips}</div>
      </div>
      <div class="sheetfoot"><button class="btn" id="confirmmove"${unchanged || move.saving ? ' disabled' : ''}>${label}</button></div>
    </div>`;
}
