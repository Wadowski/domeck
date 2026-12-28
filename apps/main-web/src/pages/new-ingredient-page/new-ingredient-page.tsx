// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AsyncResourceFailed } from "../../async-resource/async-resource-failed/async-resource-failed.js";
import { createFoodIngredient } from "../../food/food-api.js";
import { EMPTY_INGREDIENT_FORM_VALUES } from "../../food/empty-ingredient-form-values.js";
import { toCreateIngredientRequest } from "../../food/to-create-ingredient-request.js";
import { toIngredientErrorTextId } from "../../food/to-ingredient-error-text-id.js";
import { useFoodReferenceData } from "../../food/use-food-reference-data.js";
import { readNewIngredientRouteState } from "../../food/read-new-ingredient-route-state.js";
import type { IngredientErrorTextId, IngredientFormValues } from "../../food/types.js";
import { IngredientFormHeader } from "../../forms/ingredient-form/components/ingredient-form-header/ingredient-form-header.js";
import { IngredientForm } from "../../forms/ingredient-form/ingredient-form.js";
import type { IngredientFormStatus } from "../../forms/ingredient-form/types.js";
import { INGREDIENTS_PATH } from "../../food/constants.js";
import { createdIngredientHandoff } from "../../food/created-ingredient-handoff.js";
import { newIngredientPageStyle } from "./styles.js";

export const NewIngredientPage = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { ingredientName, returnsToMealEditor } = readNewIngredientRouteState(state);
  const { reference, status, reload } = useFoodReferenceData();
  const [saveStatus, setSaveStatus] = useState<IngredientFormStatus>("idle");
  const [errorTextId, setErrorTextId] = useState<IngredientErrorTextId | undefined>(undefined);
  const isMountedRef = useRef(false);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);
  const backTextId = returnsToMealEditor
    ? "food.ingredients.form.backToMeal"
    : "food.ingredients.list.heading";
  const initialValues: IngredientFormValues = {
    ...EMPTY_INGREDIENT_FORM_VALUES,
    name: ingredientName,
  };

  const leave = (): void => {
    if (returnsToMealEditor) {
      void navigate(-1);
      return;
    }
    void navigate(INGREDIENTS_PATH);
  };

  const handleSubmit = async (values: IngredientFormValues) => {
    if (reference === undefined) {
      return;
    }
    setSaveStatus("submitting");
    try {
      const created = await createFoodIngredient(
        toCreateIngredientRequest(values, reference.nutrients),
      );
      if (!isMountedRef.current) {
        return;
      }
      if (returnsToMealEditor) {
        createdIngredientHandoff.ingredient = created;
      }
      leave();
    } catch (failure) {
      if (!isMountedRef.current) {
        return;
      }
      setErrorTextId(toIngredientErrorTextId(failure));
      setSaveStatus("failed");
    }
  };

  return (
    <div style={newIngredientPageStyle}>
      {reference === undefined ? (
        <>
          <IngredientFormHeader
            title={<Text variant="heading" textId="food.ingredients.form.newHeading" />}
            backTextId={backTextId}
            onBack={leave}
          />
          {status === "failed" ? (
            <AsyncResourceFailed
              errorTextId="food.ingredients.errors.loadFailed"
              onRetry={reload}
            />
          ) : null}
        </>
      ) : (
        <IngredientForm
          mode="create"
          initialValues={initialValues}
          reference={reference}
          status={saveStatus}
          errorTextId={errorTextId}
          onSubmit={handleSubmit}
          onLeave={leave}
          backTextId={backTextId}
        />
      )}
    </div>
  );
};
