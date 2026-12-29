-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE POLICY linkable_entity_meal_read ON relations.linkable_entity
  FOR SELECT
  USING (entity_type = 'meal');
