import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContainer, type NavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackScreenProps } from '@react-navigation/native-stack';
import type { MoveOutcome, Outcome, PlannedMeal, PlannerApi, Recipe, RecipeSummary, RemoveOutcome, Week } from './api';
import { addDays, chipLabel, isoWeek, longLabel, mondayOf, rangeLabel, todayInBrussels, weekDays } from './dates';
import { changeMessageFor, messageFor, type Message } from './messages';
import { Banner, Button, DayTile, MealCard, Sheet } from './components';
import { colors, radius, TAP } from './theme';

export type RootParams = { Week: undefined; Recipes: { date: string }; Recipe: { mealId: string; recipeId: string; date: string } };
const Stack = createNativeStackNavigator<RootParams>();

/** What the screens share: the open week, the selected day and the one place that talks to the server (AD-15). */
interface Planner {
  jump: number;
  today: string; monday: string; weekId: string; week: Week | null; loadError: boolean; selected: string;
  recipes: RecipeSummary[] | null; recipesError: boolean; saving: boolean;
  select(d: string): void; step(delta: number): void; reloadWeek(): Promise<void>; loadRecipes(): Promise<void>;
  /** Reads the recipe from the catalogue each time it is shown; nothing is kept or written (INV-7). */
  getRecipe(id: string): Promise<Recipe | null>;
  /** Saves; refetches the week after anything but "already planned" so the screen shows what the server holds. */
  plan(recipe: RecipeSummary, date: string): Promise<Outcome | null>;
  /** Moves one planned meal to another day, in this week or another. On success the week of that day is shown. Null while another save is running. */
  move(mealId: string, date: string): Promise<MoveOutcome | null>;
  remove(mealId: string): Promise<RemoveOutcome | null>;
}
const PlannerContext = createContext<Planner>(null as unknown as Planner);
const usePlanner = () => useContext(PlannerContext);

export function PlannerApp({ api, now = () => new Date(), navigationRef }: { api: PlannerApi; now?: () => Date; navigationRef?: React.RefObject<NavigationContainerRef<RootParams> | null> }) {
  const [today] = useState(() => todayInBrussels(now()));
  const [monday, setMonday] = useState(() => mondayOf(today));
  const [week, setWeek] = useState<Week | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [selected, setSelected] = useState(today);
  const [recipes, setRecipes] = useState<RecipeSummary[] | null>(null);
  const [recipesError, setRecipesError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);
  const [jump, setJump] = useState(0); // bumped when the list should scroll to the selected day again (after a save or a move)
  const savingRef = useRef(false); // a ref, because two presses in one tick both see the same stale state
  const loadToken = useRef(0);
  const snackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (snackTimer.current) clearTimeout(snackTimer.current); }, []);
  const weekId = isoWeek(monday);
  const showSnack = (text: string) => {
    setSnack(text);
    if (snackTimer.current) clearTimeout(snackTimer.current);
    snackTimer.current = setTimeout(() => setSnack(null), 2600);
  };

  const loadWeek = useCallback(async (id: string) => {
    const token = ++loadToken.current;
    try {
      const w = await api.week(id);
      if (token === loadToken.current) { setWeek(w); setLoadError(false); }
    } catch {
      if (token === loadToken.current) setLoadError(true);
    }
  }, [api]);

  useEffect(() => { setWeek(null); setLoadError(false); void loadWeek(weekId); }, [weekId, loadWeek]);
  const shownWeek = week?.week === weekId ? week : null; // never show another week's meals under these days, not even for one frame

  const loadRecipes = useCallback(async () => {
    setRecipesError(false);
    try { setRecipes(await api.recipes()); } catch { setRecipesError(true); }
  }, [api]);

  const planner: Planner = {
    today, monday, weekId, week: shownWeek, loadError: loadError && !shownWeek, selected, jump, recipes, recipesError, saving,
    select: setSelected,
    step: delta => {
      const next = addDays(monday, delta * 7);
      setMonday(next);
      setSelected(next <= today && today <= addDays(next, 6) ? today : next);
    },
    reloadWeek: () => loadWeek(weekId),
    loadRecipes,
    getRecipe: api.recipe.bind(api),
    plan: async (recipe, date) => {
      if (savingRef.current) return null;
      savingRef.current = true;
      setSaving(true);
      let result: Awaited<ReturnType<PlannerApi['planMeal']>>;
      try { result = await api.planMeal({ week: weekId, date, recipeId: recipe.id }); }
      catch { result = { outcome: 'SAVE_FAILED', plannedMeal: null }; }
      finally { savingRef.current = false; setSaving(false); }
      if (result.outcome === 'SAVED') {
        setSelected(date);
        setJump(j => j + 1);
        showSnack(`Added to ${longLabel(date)}.`);
      }
      if (result.outcome !== 'ALREADY_PLANNED') await loadWeek(weekId);
      return result.outcome;
    },
    move: async (mealId, date) => {
      if (savingRef.current) return null;
      savingRef.current = true;
      setSaving(true);
      let result: Awaited<ReturnType<PlannerApi['moveMeal']>>;
      try { result = await api.moveMeal({ id: mealId, date }); }
      catch { result = { outcome: 'SAVE_FAILED', plannedMeal: null }; }
      finally { savingRef.current = false; setSaving(false); }
      if (result.outcome === 'MOVED') {
        showSnack(`Moved to ${longLabel(date)}.`);
        setSelected(date);
        setJump(j => j + 1);
        const target = mondayOf(date);
        if (target !== monday) setMonday(target); // the effect on the week id loads it
        else await loadWeek(weekId);
      } else if (result.outcome !== 'ALREADY_PLANNED') {
        if (result.outcome === 'NOT_FOUND') showSnack('That meal was already removed.');
        await loadWeek(weekId); // AD-15: show what the server holds
      }
      return result.outcome;
    },
    remove: async mealId => {
      if (savingRef.current) return null;
      savingRef.current = true;
      setSaving(true);
      let outcome: RemoveOutcome;
      try { outcome = await api.removeMeal(mealId); }
      catch { outcome = 'SAVE_FAILED'; }
      finally { savingRef.current = false; setSaving(false); }
      if (outcome === 'REMOVED') showSnack('Removed from your plan.');
      if (outcome === 'NOT_FOUND') showSnack('That meal was already removed.');
      await loadWeek(weekId);
      return outcome;
    },
  };

  return (
    <PlannerContext.Provider value={planner}>
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator screenOptions={{ headerTintColor: colors.ink, headerStyle: { backgroundColor: colors.raised }, headerShadowVisible: false, contentStyle: { backgroundColor: colors.base } }}>
          <Stack.Screen name="Week" component={WeekRoute} options={{ headerShown: false }} />
          <Stack.Screen name="Recipe" component={RecipeDetailRoute} options={({ route }) => ({ title: longLabel(route.params.date), headerBackTitle: 'Back' })} />
          <Stack.Screen name="Recipes" component={RecipesRoute} options={{ title: 'Choose a recipe', headerBackTitle: 'Back' }} />
        </Stack.Navigator>
      </NavigationContainer>
      {snack ? <View style={st.snack} accessibilityRole="alert" testID="snack"><Text style={st.snackText}>{snack}</Text></View> : null}
    </PlannerContext.Provider>
  );
}

function WeekRoute({ navigation }: NativeStackScreenProps<RootParams, 'Week'>) {
  const p = usePlanner();
  return (
    <SafeAreaView style={st.root} edges={['top']}>
      <WeekScreen jump={p.jump} week={p.week} loadError={p.loadError} monday={p.monday} weekId={p.weekId} today={p.today} selected={p.selected}
        onSelect={p.select} onStep={p.step} onRetry={p.reloadWeek}
        onOpenMeal={m => navigation.navigate('Recipe', { mealId: m.id, recipeId: m.recipeId, date: m.date })}
        onAdd={date => { p.select(date); if (!p.recipes) void p.loadRecipes(); navigation.navigate('Recipes', { date }); }} />
    </SafeAreaView>
  );
}

interface SheetState { recipe: RecipeSummary; date: string; message: Message | null }

function RecipesRoute({ navigation, route }: NativeStackScreenProps<RootParams, 'Recipes'>) {
  const p = usePlanner();
  const [sheet, setSheet] = useState<SheetState | null>(null);

  const save = async () => {
    if (!sheet) return;
    const { recipe, date } = sheet;
    const outcome = await p.plan(recipe, date);
    if (outcome === null) return;
    if (outcome === 'SAVED') { setSheet(null); navigation.goBack(); return; }
    setSheet({ ...sheet, message: messageFor(outcome, { recipeName: recipe.name, date, weekMonday: p.monday }) });
  };

  return (
    <View style={st.root}>
      <RecipeScreen recipes={p.recipes} error={p.recipesError} day={route.params.date} onPick={r => setSheet({ recipe: r, date: route.params.date, message: null })} onRetry={p.loadRecipes} />
      <Sheet visible={!!sheet} onClose={() => !p.saving && setSheet(null)}>
        {sheet && (
          <>
            {sheet.message ? <Banner testID="sheet-message" message={sheet.message} /> : null}
            <Text style={st.sheetTitle}>{sheet.recipe.name}</Text>
            {sheet.recipe.category ? <Text style={st.muted}>{sheet.recipe.category}</Text> : null}
            <Text style={st.label}>DAY</Text>
            <View style={st.chips} accessibilityRole="radiogroup">
              {weekDays(p.monday).map(d => (
                <Pressable key={d} testID={`chip-${d}`} accessibilityRole="radio" accessibilityState={{ checked: d === sheet.date }}
                  onPress={() => setSheet({ ...sheet, date: d, message: null })}
                  style={[st.chip, d === sheet.date && st.chipOn]}>
                  <Text style={d === sheet.date ? st.chipTextOn : st.chipText}>{chipLabel(d)}</Text>
                </Pressable>
              ))}
            </View>
            <Button testID="sheet-add" label={sheet.message?.tone === 'error' ? 'Try again' : `Add to ${longLabel(sheet.date)}`} onPress={save} disabled={p.saving} />
            <Button testID="sheet-cancel" kind="quiet" label="Cancel" onPress={() => setSheet(null)} />
          </>
        )}
      </Sheet>
    </View>
  );
}

interface WeekScreenProps {
  jump: number; week: Week | null; loadError: boolean; monday: string; weekId: string; today: string; selected: string;
  onSelect: (d: string) => void; onStep: (delta: number) => void; onAdd: (d: string) => void; onRetry: () => void; onOpenMeal: (m: PlannedMeal) => void;
}

function WeekScreen({ jump, week, loadError, monday, weekId, today, selected, onSelect, onStep, onAdd, onRetry, onOpenMeal }: WeekScreenProps) {
  const scroll = useRef<ScrollViewInstance>(null);
  const sectionY = useRef<Record<string, number>>({});
  const lock = useRef(false);
  const lockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (lockTimer.current) clearTimeout(lockTimer.current); }, []);
  const days = weekDays(monday);

  const pendingJump = useRef(true);
  const goTo = (date: string, animated: boolean) => {
    const y = sectionY.current[date];
    if (y === undefined) return false;
    lock.current = true;
    scroll.current?.scrollTo({ y: Math.max(0, y - 8), animated });
    if (lockTimer.current) clearTimeout(lockTimer.current);
    lockTimer.current = setTimeout(() => { lock.current = false; }, 450);
    return true;
  };

  // Jump to the selected day when a week has loaded and after a save or move. The day's position is only known once it has been laid out, so wait for that if needed.
  useEffect(() => {
    if (!week) { sectionY.current = {}; pendingJump.current = true; return; }
    pendingJump.current = !goTo(selected, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [week?.week, jump]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (lock.current) return;
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    let current = days[0];
    for (const d of days) if ((sectionY.current[d] ?? Infinity) <= contentOffset.y + 40) current = d;
    const scrollable = contentSize.height > layoutMeasurement.height + 4;
    if (scrollable && contentOffset.y + layoutMeasurement.height >= contentSize.height - 4) current = days[6];
    if (current !== selected) onSelect(current);
  };

  const byDate = new Map(week?.days.map(d => [d.date, d.meals]));

  return (
    <View style={{ flex: 1 }}>
      <View style={st.header}><Text style={st.title} accessibilityRole="header">My weekly plan</Text></View>
      <View style={st.strip}>
        <View style={st.weekRow}>
          <Pressable testID="prev-week" accessibilityRole="button" accessibilityLabel="Previous week" onPress={() => onStep(-1)} style={st.arrow}><Text style={st.arrowText}>‹</Text></Pressable>
          <Text testID="week-label" style={st.weekLabel}>Week {weekId} · {rangeLabel(monday)}</Text>
          <Pressable testID="next-week" accessibilityRole="button" accessibilityLabel="Next week" onPress={() => onStep(1)} style={st.arrow}><Text style={st.arrowText}>›</Text></Pressable>
        </View>
        <View style={{ flexDirection: 'row', gap: 2 }} accessibilityRole="tablist">
          {days.map(d => (
            <DayTile key={d} date={d} selected={d === selected} today={d === today} count={byDate.get(d)?.length ?? 0}
              onPress={() => { onSelect(d); goTo(d, true); }} />
          ))}
        </View>
      </View>
      {loadError ? (
        <View style={st.pad}>
          <Banner testID="load-error" message={{ tone: 'error', text: "Couldn't load your plan." }} />
          <View style={{ height: 12 }} />
          <Button testID="retry-load" label="Try again" onPress={onRetry} />
        </View>
      ) : !week ? (
        <View style={st.center}><Text style={st.muted} testID="loading">Loading your plan…</Text></View>
      ) : (
        <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={32} contentContainerStyle={st.pad} testID="days">
          {days.map(d => {
            const meals = byDate.get(d) ?? [];
            return (
              <View key={d} testID={`day-${d}`} onLayout={e => { sectionY.current[d] = e.nativeEvent.layout.y; if (pendingJump.current && d === selected) pendingJump.current = !goTo(d, false); }}
                style={[st.section, d === selected && { backgroundColor: colors.tint }]}>
                <View style={st.dayHead}>
                  <Text style={st.dayTitle} accessibilityRole="header">{longLabel(d)}{d === today ? '  · Today' : ''}</Text>
                  <Pressable testID={`add-meal-${d}`} accessibilityRole="button" accessibilityLabel={`Add a meal on ${longLabel(d)}`} onPress={() => onAdd(d)} style={st.addMeal}>
                    <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 15 }}>+ Add meal</Text>
                  </Pressable>
                </View>
                {meals.length === 0
                  ? <Text style={st.muted} testID={`empty-${d}`}>Nothing planned</Text>
                  : meals.map(m => <MealCard key={m.id} meal={m} onPress={() => onOpenMeal(m)} />)}
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

type DetailState = { kind: 'loading' } | { kind: 'ready'; recipe: Recipe } | { kind: 'missing' } | { kind: 'error' };

/** Story 2: shows the catalogue recipe of a planned meal. Read-only: it never writes to the plan. */
function RecipeDetailRoute({ navigation, route }: NativeStackScreenProps<RootParams, 'Recipe'>) {
  const p = usePlanner();
  const { recipeId } = route.params;
  const [state, setState] = useState<DetailState>({ kind: 'loading' });
  const [sheet, setSheet] = useState<SheetKind>(null);
  const load = useCallback(async () => {
    setState({ kind: 'loading' });
    try {
      const recipe = await p.getRecipe(recipeId);
      setState(recipe ? { kind: 'ready', recipe } : { kind: 'missing' });
    } catch {
      setState({ kind: 'error' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipeId]);
  useEffect(() => { void load(); }, [load]);

  // The actions button sits in the screen body, not the native header, so it is there in every state below.
  return (
    <View style={st.flex}>
      <View style={st.actionsBar}>
        <Pressable testID="meal-actions" accessibilityRole="button" accessibilityLabel="More actions" onPress={() => setSheet('actions')} style={st.arrow}>
          <Text style={st.arrowText}>⋯</Text>
        </Pressable>
      </View>
      <RecipeBody state={state} load={load} onBack={() => navigation.goBack()} />
      <ChangeSheets mealId={route.params.mealId} date={route.params.date} sheet={sheet} setSheet={setSheet} onDone={() => navigation.goBack()} />
    </View>
  );
}

function RecipeBody({ state, load, onBack }: { state: DetailState; load: () => void; onBack: () => void }) {
  if (state.kind === 'loading') return <View style={st.center}><Text style={st.muted} testID="recipe-loading">Loading the recipe…</Text></View>;
  if (state.kind === 'missing') {
    return (
      <View style={st.pad}>
        <Banner testID="recipe-missing" message={{ tone: 'warn', text: "We can't find this recipe any more. It is still on your plan." }} />
        <View style={st.gap} />
        <Button testID="recipe-back-to-week" kind="quiet" label="Back to the week" onPress={onBack} />
      </View>
    );
  }
  if (state.kind === 'error') {
    return (
      <View style={st.pad}>
        <Banner testID="recipe-error" message={{ tone: 'error', text: "Couldn't load the recipe." }} />
        <View style={st.gap} />
        <Button testID="recipe-retry" label="Try again" onPress={load} />
      </View>
    );
  }
  const r = state.recipe;
  return (
    <ScrollView contentContainerStyle={st.pad} testID="recipe-details">
      <Text style={st.recipeTitle} accessibilityRole="header" testID="recipe-name">{r.name}</Text>
      <View style={st.pills}>
        <Text style={st.pill} testID="recipe-category">{r.category}</Text>
        <Text style={st.pill} testID="recipe-yield">{r.yield}</Text>
      </View>
      <View style={st.card2}>
        <Text style={st.label}>INGREDIENTS</Text>
        {r.ingredients.map((i, n) => <Text key={n} style={st.line} testID={`ingredient-${n}`}>• {i}</Text>)}
      </View>
      <View style={st.card2}>
        <Text style={st.label}>STEPS</Text>
        {r.steps.map(s => <Text key={s.position} style={st.line} testID={`step-${s.position}`}>{s.position}. {s.text}</Text>)}
      </View>
      {r.source ? <Text style={st.source} testID="recipe-source" selectable>Source: {r.source}</Text> : null}
    </ScrollView>
  );
}

type SheetKind = 'actions' | 'move' | 'remove' | null;

/** Story 3: the actions, move and remove sheets of one planned meal (E02). Messages stay inside the sheet, like when planning. */
function ChangeSheets({ mealId, date, sheet, setSheet, onDone }: { mealId: string; date: string; sheet: SheetKind; setSheet: (s: SheetKind) => void; onDone: () => void }) {
  const p = usePlanner();
  const meal = p.week?.days.flatMap(d => d.meals).find(m => m.id === mealId);
  const name = meal?.recipeName ?? 'This meal';
  const [targetMonday, setTargetMonday] = useState(() => mondayOf(date));
  const [target, setTarget] = useState<string | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const open = (s: SheetKind) => { setMessage(null); setTarget(null); setTargetMonday(mondayOf(date)); setSheet(s); };
  const close = () => { if (!p.saving) setSheet(null); };

  const move = async () => {
    if (!target) return;
    const outcome = await p.move(mealId, target);
    if (outcome === null) return;
    if (outcome === 'MOVED' || outcome === 'NOT_FOUND') { setSheet(null); onDone(); return; }
    setMessage(changeMessageFor(outcome, { recipeName: name, date: target }));
  };
  const remove = async () => {
    const outcome = await p.remove(mealId);
    if (outcome === null) return;
    if (outcome === 'REMOVED' || outcome === 'NOT_FOUND') { setSheet(null); onDone(); return; }
    setMessage(changeMessageFor(outcome, { recipeName: name, date }));
  };

  return (
    <Sheet visible={sheet !== null} onClose={close}>
      {sheet === 'actions' && (
        <>
          <Text style={st.sheetTitle}>{name}</Text>
          <Button testID="action-move" kind="quiet" label="Move to another day" onPress={() => open('move')} />
          <Button testID="action-remove" kind="quiet" label="Remove from plan" onPress={() => open('remove')} />
          <Button testID="action-cancel" kind="quiet" label="Cancel" onPress={close} />
        </>
      )}
      {sheet === 'move' && (
        <>
          {message ? <Banner testID="sheet-message" message={message} /> : null}
          <Text style={st.sheetTitle}>Move {name}</Text>
          <View style={st.weekRow}>
            <Pressable testID="move-prev-week" accessibilityRole="button" accessibilityLabel="Previous week" onPress={() => setTargetMonday(addDays(targetMonday, -7))} style={st.arrow}><Text style={st.arrowText}>‹</Text></Pressable>
            <Text testID="move-week-label" style={st.weekLabel}>{rangeLabel(targetMonday)}</Text>
            <Pressable testID="move-next-week" accessibilityRole="button" accessibilityLabel="Next week" onPress={() => setTargetMonday(addDays(targetMonday, 7))} style={st.arrow}><Text style={st.arrowText}>›</Text></Pressable>
          </View>
          <Text style={st.label}>DAY</Text>
          <View style={st.chips} accessibilityRole="radiogroup">
            {weekDays(targetMonday).map(d => {
              const here = d === date;
              return (
                <Pressable key={d} testID={`move-chip-${d}`} accessibilityRole="radio" accessibilityState={{ checked: d === target, disabled: here }}
                  onPress={here ? undefined : () => { setTarget(d); setMessage(null); }}
                  style={[st.chip, d === target && st.chipOn, here && { opacity: 0.4 }]}>
                  <Text style={d === target ? st.chipTextOn : st.chipText}>{chipLabel(d)}</Text>
                </Pressable>
              );
            })}
          </View>
          <Button testID="move-confirm" label={message?.tone === 'error' ? 'Try again' : target ? `Move to ${longLabel(target)}` : 'Pick a day'} onPress={move} disabled={p.saving || !target} />
          <Button testID="move-cancel" kind="quiet" label="Cancel" onPress={close} />
        </>
      )}
      {sheet === 'remove' && (
        <>
          {message ? <Banner testID="sheet-message" message={message} /> : null}
          <Text style={st.sheetTitle}>Remove {name} from {longLabel(date)}?</Text>
          <Text style={st.muted}>This can't be undone. The recipe stays in the list.</Text>
          <Button testID="remove-confirm" label={message?.tone === 'error' ? 'Try again' : 'Remove'} onPress={remove} disabled={p.saving} />
          <Button testID="remove-cancel" kind="quiet" label="Keep it" onPress={close} />
        </>
      )}
    </Sheet>
  );
}

function RecipeScreen({ recipes, error, day, onPick, onRetry }: { recipes: RecipeSummary[] | null; error: boolean; day: string; onPick: (r: RecipeSummary) => void; onRetry: () => void }) {
  return (
    <View style={st.flex}>
      <Text style={[st.muted, st.forDay]}>For {longLabel(day)}</Text>
      {error ? (
        <View style={st.pad}><Banner message={{ tone: 'error', text: "Couldn't load the recipes." }} /><View style={st.gap} /><Button label="Try again" onPress={onRetry} /></View>
      ) : !recipes ? (
        <View style={st.center}><Text style={st.muted}>Loading recipes…</Text></View>
      ) : (
        <ScrollView contentContainerStyle={st.pad} testID="recipe-list">
          {recipes.map(r => (
            <Pressable key={r.id} testID={`recipe-${r.id}`} accessibilityRole="button" onPress={() => onPick(r)} style={st.recipeRow}>
              <Text style={st.recipeName}>{r.name}</Text>
              {r.category ? <Text style={st.muted}>{r.category}</Text> : null}
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.base },
  actionsBar: { alignItems: 'flex-end', paddingHorizontal: 8 },
  header: { backgroundColor: colors.raised, paddingHorizontal: 18, paddingTop: 20, paddingBottom: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  title: { color: colors.ink, fontSize: 22, fontWeight: '800' },
  strip: { backgroundColor: colors.raised, paddingHorizontal: 12, paddingBottom: 16 },
  weekRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 },
  weekLabel: { color: colors.muted, fontSize: 15, fontWeight: '600' },
  arrow: { minWidth: TAP, minHeight: TAP, alignItems: 'center', justifyContent: 'center' },
  arrowText: { color: colors.ink, fontSize: 28 },
  pad: { padding: 18, paddingBottom: 48 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  muted: { color: colors.muted, fontSize: 14 },
  section: { borderRadius: radius.lg, paddingHorizontal: 14, paddingBottom: 10, marginBottom: 14 },
  dayHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: TAP },
  dayTitle: { color: colors.muted, fontSize: 15, fontWeight: '700', flexShrink: 1 },
  addMeal: { minHeight: TAP, minWidth: TAP, justifyContent: 'center', paddingLeft: 12 },
  recipeRow: { backgroundColor: colors.raised, borderRadius: radius.md, padding: 16, minHeight: 64, marginBottom: 10, gap: 4 },
  sheetTitle: { color: colors.ink, fontSize: 19, fontWeight: '800' },
  label: { color: colors.muted, fontSize: 13, fontWeight: '700', letterSpacing: 0.6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: TAP, minWidth: 72, borderRadius: radius.full, backgroundColor: colors.base, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  snack: { position: 'absolute', left: 16, right: 16, bottom: 28, backgroundColor: colors.ink, borderRadius: radius.full, paddingVertical: 14, paddingHorizontal: 18 },
  snackText: { color: '#fff', fontWeight: '600' },
  flex: { flex: 1 },
  gap: { height: 12 },
  forDay: { paddingHorizontal: 18, paddingTop: 4 },
  recipeTitle: { color: colors.ink, fontSize: 26, fontWeight: '800', marginBottom: 10 },
  pills: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  pill: { backgroundColor: colors.raised, color: colors.ink, fontWeight: '600', fontSize: 13, paddingVertical: 4, paddingHorizontal: 12, borderRadius: radius.full, overflow: 'hidden' },
  card2: { backgroundColor: colors.raised, borderRadius: radius.lg, padding: 16, marginTop: 14, gap: 8 },
  line: { color: colors.ink, fontSize: 16, lineHeight: 23 },
  source: { color: colors.muted, fontSize: 13, marginTop: 18 },
  recipeName: { color: colors.ink, fontWeight: '600', fontSize: 16 },
  chipOn: { backgroundColor: colors.primary },
  chipText: { color: colors.ink, fontWeight: '500' },
  chipTextOn: { color: colors.primaryInk, fontWeight: '700' },
});
