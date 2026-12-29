import { longLabel, rangeLabel } from './dates';
import type { MoveOutcome, Outcome, RemoveOutcome } from './api';

export type Tone = 'warn' | 'error';
export interface Message { tone: Tone; text: string }

// Wording proposed in EXPERIENCE.md (UX-1); the Product Owner confirms it.
export function messageFor(outcome: Outcome, ctx: { recipeName: string; date: string; weekMonday: string }): Message | null {
  switch (outcome) {
    case 'ALREADY_PLANNED':
      return { tone: 'warn', text: `${ctx.recipeName} is already planned for ${longLabel(ctx.date)}.` };
    case 'DATE_OUTSIDE_WEEK':
      return { tone: 'warn', text: `${longLabel(ctx.date)} is not in this week (${rangeLabel(ctx.weekMonday, false)}). Pick a day from this week.` };
    case 'RECIPE_NOT_IN_CATALOGUE':
      return { tone: 'warn', text: 'That recipe is not in the catalogue.' };
    case 'SAVE_FAILED':
      return { tone: 'error', text: "Couldn't save. Your plan has not changed." };
    default:
      return null;
  }
}

/** Messages of the move and remove sheets. Same tones as the planning messages. */
export function changeMessageFor(outcome: MoveOutcome | RemoveOutcome, ctx: { recipeName: string; date: string }): Message | null {
  switch (outcome) {
    case 'ALREADY_PLANNED':
      return { tone: 'warn', text: `${ctx.recipeName} is already planned for ${longLabel(ctx.date)}.` };
    case 'SAVE_FAILED':
      return { tone: 'error', text: "Couldn't save the change. Your plan is as it was." };
    default:
      return null;
  }
}
