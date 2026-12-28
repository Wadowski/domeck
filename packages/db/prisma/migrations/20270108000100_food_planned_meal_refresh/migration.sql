-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE POLICY meal_plan_item_refresh_read ON food.meal_plan_item
  FOR SELECT
  USING (meal_version_id = NULLIF(current_setting('app.refresh_meal_version_id', true), '')::uuid);

CREATE POLICY family_membership_refresh_read ON food.family_membership
  FOR SELECT
  USING (family_id = NULLIF(current_setting('app.refresh_family_id', true), '')::uuid);

CREATE POLICY meal_plan_access_refresh_read ON food.meal_plan_access
  FOR SELECT
  USING (family_id = NULLIF(current_setting('app.refresh_family_id', true), '')::uuid);
