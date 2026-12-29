import type { ImageSourcePropType } from "react-native";

/**
 * Photo files are kept outside the catalogue (INV-2). Until the source and usage rights
 * are confirmed (OQ-6), no recipe has a photo, so every recipe shows the fallback tile.
 * To add photos later, bundle the files and map recipe `@id` to `require(...)` here.
 */
const PHOTOS: Record<string, ImageSourcePropType> = {};

export function photoFor(recipeId: string): ImageSourcePropType | undefined {
  return PHOTOS[recipeId];
}
