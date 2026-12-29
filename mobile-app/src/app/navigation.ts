import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Week: {
    /** Open this date's week and select this day (after a save). */
    focusDate?: string;
    /** Success message to show on arrival. */
    notice?: string;
    /** Planned meal to highlight on arrival. */
    highlightMealId?: string;
    /** Changes on every navigation so the same params still apply twice. */
    nonce?: number;
  } | undefined;
  AddMeal: {
    /** Any date in the week open on the Week screen. */
    openWeek: string;
    /** The day selected on the Week screen. */
    date: string;
    /** A recipe already chosen, from a suggested card. */
    recipeId?: string;
  };
};

export type WeekProps = NativeStackScreenProps<RootStackParamList, 'Week'>;
export type AddMealProps = NativeStackScreenProps<RootStackParamList, 'AddMeal'>;
