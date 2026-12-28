// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { webFoodClient } from "../../api/web-api-client.js";
import type { FoodIngredient, NewMealState } from "../../food/types.js";
import { addIngredientToDraft } from "../../meals/add-ingredient-to-draft.js";
import { EMPTY_MEAL_DRAFT } from "../../meals/constants.js";
import { loadMealForEditing } from "../../meals/load-meal-for-editing.js";
import { toCreateMealRequest } from "../../meals/to-create-meal-request.js";
import { toDraftValues } from "../../meals/to-draft-values.js";
import { toMealDraft } from "../../meals/to-meal-draft.js";
import type { MealDraft } from "../../meals/types.js";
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
  const [saveFailed, setSaveFailed] = useState(false);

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

  const submit = async (send: () => Promise<EditorDestination>) => {
    setSaving(true);
    setSaveFailed(false);
    try {
      const destination = await send();
      navigate(destination.to, destination.options);
    } catch {
      setSaveFailed(true);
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
    saveFailed,
    change,
    addIngredient,
    createIngredient,
    save,
    branch,
    reload,
  };
};
