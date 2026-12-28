// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState } from "@offgrid/ui";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AsyncResourceView } from "../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../async-resource/to-async-resource.js";
import { NEW_INGREDIENT_PATH } from "../../food/constants.js";
import { useFoodReferenceData } from "../../food/use-food-reference-data.js";
import { useIngredientSearch } from "../../food/use-ingredient-search.js";
import type { NewIngredientRouteState } from "../../food/types.js";
import { IngredientListSkeleton } from "../../lists/ingredient-list/components/ingredient-list-skeleton/ingredient-list-skeleton.js";
import { IngredientList } from "../../lists/ingredient-list/ingredient-list.js";
import { MissingIngredientPrompt } from "../../lists/missing-ingredient-prompt/missing-ingredient-prompt.js";
import { IngredientFilters } from "./components/ingredient-filters/ingredient-filters.js";
import { IngredientsHeader } from "./components/ingredients-header/ingredients-header.js";
import { ingredientsEmptyStyle, ingredientsPageStyle } from "./styles.js";

export const IngredientsPage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [categoryCode, setCategoryCode] = useState("");
  const { reference } = useFoodReferenceData();
  const search = useIngredientSearch({ query, categoryCode });
  const isFiltered = query.trim() !== "" || categoryCode !== "";
  const showCatalogEmpty = search.isCatalogEmpty && !isFiltered;
  const categories = reference?.categories ?? [];

  return (
    <div style={ingredientsPageStyle}>
      <IngredientsHeader showNewButton={!showCatalogEmpty} />
      {showCatalogEmpty ? null : (
        <IngredientFilters
          query={query}
          categoryCode={categoryCode}
          categories={categories}
          onQueryChange={setQuery}
          onCategoryChange={setCategoryCode}
        />
      )}
      <AsyncResourceView
        resource={toAsyncResource(search.status, search.ingredients)}
        skeleton={<IngredientListSkeleton />}
        isEmpty={(items) => items.length === 0}
        empty={
          showCatalogEmpty ? (
            <div style={ingredientsEmptyStyle}>
              <EmptyState
                testId="ingredient-list-empty"
                iconName="egg_alt"
                iconSize="1.75rem"
                iconTileSize="3.5rem"
                titleTextId="food.ingredients.list.empty"
                hintTextId="food.ingredients.list.emptyHint"
                action={{
                  textId: "food.ingredients.list.newIngredient",
                  testId: "ingredient-empty-new",
                  variant: "primary",
                  iconName: "add",
                  onClick: () => navigate(NEW_INGREDIENT_PATH),
                }}
              />
            </div>
          ) : (
            <MissingIngredientPrompt
              onCreate={() =>
                navigate(NEW_INGREDIENT_PATH, {
                  state: {
                    ingredientName: query.trim(),
                    returnsToMealEditor: false,
                  } satisfies NewIngredientRouteState,
                })
              }
            />
          )
        }
        errorTextId="food.ingredients.errors.loadFailed"
        onRetry={search.reload}
      >
        {(items) => (
          <IngredientList
            ingredients={items}
            categories={categories}
            allergens={reference?.allergens ?? []}
            hasMore={search.hasMore}
            loadingMore={search.loadingMore}
            onLoadMore={() => void search.loadMore()}
          />
        )}
      </AsyncResourceView>
    </div>
  );
};
