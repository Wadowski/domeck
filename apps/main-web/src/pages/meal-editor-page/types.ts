// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Ref } from "react";
import type { NavigateOptions } from "react-router-dom";
import type { FoodIngredient, MealPartCandidate, MealPartSearchState } from "../../food/types.js";
import type {
  DraftIngredientLine,
  DraftMealPart,
  MealDraft,
  MealEditorStep,
  MealSaveErrorTextId,
} from "../../meals/types.js";

export type MealEditorStatus = "loading" | "ready" | "failed";

export type EditorDestination = { to: string; options?: NavigateOptions };

export type MealEditorState = {
  readonly status: MealEditorStatus;
  readonly draft: MealDraft;
  readonly owned: boolean;
  readonly savedTitle: string | undefined;
  readonly saving: boolean;
  readonly saveErrorTextId: MealSaveErrorTextId | null;
  readonly change: (patch: Partial<MealDraft>) => void;
  readonly addIngredient: (ingredient: FoodIngredient) => void;
  readonly addPart: (candidate: MealPartCandidate) => void;
  readonly removePart: (index: number) => void;
  readonly setPartServings: (index: number, servings: string) => void;
  readonly createIngredient: (ingredientName: string) => Promise<void>;
  readonly save: () => Promise<void>;
  readonly branch: () => Promise<void>;
  readonly reload: () => void;
};

export type MealFieldsCardProps = {
  readonly draft: MealDraft;
  readonly disabled: boolean;
  readonly onChange: (patch: Partial<MealDraft>) => void;
};

export type MealIngredientsEditorProps = {
  readonly draft: MealDraft;
  readonly owned: boolean;
  readonly onChange: (patch: Partial<MealDraft>) => void;
  readonly onAdd: (ingredient: FoodIngredient) => void;
  readonly onCreateIngredient: (ingredientName: string) => void;
};

export type EditorIngredientRowProps = {
  readonly index: number;
  readonly name: string;
  readonly line: DraftIngredientLine;
  readonly owned: boolean;
  readonly onChange: (line: DraftIngredientLine) => void;
  readonly onRemove: () => void;
};

export type IngredientPickerProps = {
  readonly inputRef: Ref<HTMLInputElement>;
  readonly onAdd: (ingredient: FoodIngredient) => void;
  readonly onCreate: (ingredientName: string) => void;
};

export type MealPartsEditorProps = {
  readonly editMealId: string | undefined;
  readonly draft: MealDraft;
  readonly owned: boolean;
  readonly onAdd: (candidate: MealPartCandidate) => void;
  readonly onRemove: (index: number) => void;
  readonly onServingsChange: (index: number, servings: string) => void;
};

export type EditorPartRowProps = {
  readonly index: number;
  readonly part: DraftMealPart;
  readonly owned: boolean;
  readonly onServingsChange: (servings: string) => void;
  readonly onRemove: () => void;
};

export type MealPartPickerProps = {
  readonly excludedMealIds: readonly string[];
  readonly onAdd: (candidate: MealPartCandidate) => void;
};

export type MealPartResultsProps = {
  readonly search: MealPartSearchState;
  readonly onAdd: (candidate: MealPartCandidate) => void;
};

export type MealStepsEditorProps = {
  readonly steps: readonly MealEditorStep[];
  readonly hasParts: boolean;
  readonly owned: boolean;
  readonly onChange: (patch: Partial<MealDraft>) => void;
};

export type EditorStepProps = {
  readonly number: number;
  readonly step: MealEditorStep;
  readonly owned: boolean;
  readonly onChange: (step: MealEditorStep) => void;
  readonly onRemove: () => void;
};

export type EarlyPrepFieldsProps = {
  readonly number: number;
  readonly step: MealEditorStep;
  readonly disabled: boolean;
  readonly onChange: (step: MealEditorStep) => void;
};

export type MealEditorPrimaryActionProps = {
  readonly editor: MealEditorState;
};
