// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { webFoodClient } from "../../api/web-api-client.js";
import type { FoodIngredient, MealPartCandidate, NewMealState } from "../../food/types.js";
import { addIngredientToDraft } from "../../meals/add-ingredient-to-draft.js";
import { EMPTY_MEAL_DRAFT } from "../../meals/constants.js";
import { loadMealForEditing } from "../../meals/load-meal-for-editing.js";
import { toCreateMealRequest } from "../../meals/to-create-meal-request.js";
import { toDraftMealPart } from "../../meals/to-draft-meal-part.js";
import { toDraftValues } from "../../meals/to-draft-values.js";
import { toMealDraft } from "../../meals/to-meal-draft.js";
import { toSaveErrorTextId } from "../../meals/to-save-error-text-id.js";
import type { MealDraft, MealSaveErrorTextId } from "../../meals/types.js";
import { toPlannerDestination } from "./to-planner-destination.js";
import { useCreateMissingIngredient } from "./use-create-missing-ingredient.js";
import { useRestoredMealEditor } from "./use-restored-meal-editor.js";
import type { EditorDestination, MealEditorState, MealEditorStatus } from "./types.js";

export const useMealEditor = (
  mealId: string | undefined,
  currentUserId: string | undefined,
  newMeal: NewMealState | undefined,
): MealEditorState => {
  const navigate = useNavigate();
  const restored = useRestoredMealEditor(mealId);
  const [draft, setDraft] = useState<MealDraft>(
    () => restored?.draft ?? { ...EMPTY_MEAL_DRAFT, title: newMeal?.title ?? "" },
  );
  const [status, setStatus] = useState<MealEditorStatus>(
    restored !== undefined || mealId === undefined ? "ready" : "loading",
  );
  const [owned, setOwned] = useState(restored?.owned ?? true);
  const [baseVersion, setBaseVersion] = useState<number | undefined>(restored?.baseVersion);
  const [savedTitle, setSavedTitle] = useState<string | undefined>(restored?.savedTitle);
  const [saving, setSaving] = useState(false);
  const [saveErrorTextId, setSaveErrorTextId] = useState<MealSaveErrorTextId | null>(null);

  const reload = useCallback(() => {
    if (mealId === undefined) {
      return;
    }
    setStatus("loading");
    loadMealForEditing(mealId, currentUserId)
      .then((loaded) => {
        setDraft(toMealDraft(loaded));
        setOwned(loaded.owned);
        setBaseVersion(loaded.baseVersion);
        setSavedTitle(loaded.values.title);
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
  }, [mealId, currentUserId]);

  useEffect(() => {
    if (restored !== undefined && restored.mealId === mealId) {
      return;
    }
    reload();
  }, [reload]);

  const change = (patch: Partial<MealDraft>) => setDraft((current) => ({ ...current, ...patch }));

  const addIngredient = (ingredient: FoodIngredient) =>
    setDraft((current) => addIngredientToDraft(current, ingredient));

  const createIngredient = useCreateMissingIngredient(
    { mealId, draft, owned, baseVersion, savedTitle },
    newMeal,
  );

  const addPart = (candidate: MealPartCandidate) =>
    setDraft((current) => ({
      ...current,
      parts: [...current.parts, toDraftMealPart(candidate)],
    }));

  const removePart = (index: number) =>
    setDraft((current) => ({
      ...current,
      parts: current.parts.filter((_, at) => at !== index),
    }));

  const setPartServings = (index: number, servings: string) =>
    setDraft((current) => ({
      ...current,
      parts: current.parts.map((part, at) => (at === index ? { ...part, servings } : part)),
    }));

  const submit = async (send: () => Promise<EditorDestination>) => {
    setSaving(true);
    setSaveErrorTextId(null);
    try {
      const destination = await send();
      navigate(destination.to, destination.options);
    } catch (error) {
      setSaveErrorTextId(toSaveErrorTextId(error));
    } finally {
      setSaving(false);
    }
  };

  const save = () =>
    submit(async () => {
      const request = toCreateMealRequest(toDraftValues(draft));
      if (mealId !== undefined && owned && baseVersion !== undefined) {
        await webFoodClient.publishMealVersion(mealId, { ...request, basedOnVersion: baseVersion });
        return { to: `/meals/${mealId}` };
      }
      const meal = await webFoodClient.createMeal(request);
      if (newMeal !== undefined) {
        return toPlannerDestination(newMeal.pick, meal);
      }
      return { to: `/meals/${meal.id}` };
    });

  const branch = async () => {
    if (mealId === undefined || baseVersion === undefined) {
      return;
    }
    await submit(async () => {
      const forked = await webFoodClient.forkMealVersion(mealId, baseVersion);
      return { to: `/meals/${forked.id}/edit` };
    });
  };

  return {
    status,
    draft,
    owned,
    savedTitle,
    saving,
    saveErrorTextId,
    change,
    addIngredient,
    addPart,
    removePart,
    setPartServings,
    createIngredient,
    save,
    branch,
    reload,
  };
};
