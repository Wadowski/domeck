-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE TABLE food.meal_version_part (
  meal_version_id uuid    NOT NULL REFERENCES food.meal_version (id),
  sort_order      integer NOT NULL CHECK (sort_order >= 0),
  part_meal_id    uuid    NOT NULL REFERENCES food.meal (id),
  servings        integer NOT NULL CHECK (servings BETWEEN 1 AND 1000),
  PRIMARY KEY (meal_version_id, sort_order),
  UNIQUE (meal_version_id, part_meal_id)
);
SELECT public.offgrid_declare_scope('food', 'meal_version_part', 'shared');
GRANT INSERT ON food.meal_version_part TO offgrid_app;
CREATE INDEX meal_version_part_part_meal_id_idx ON food.meal_version_part (part_meal_id);

CREATE TABLE food.meal_link_lock (
  lock_key text   PRIMARY KEY CHECK (lock_key = 'instance'),
  revision bigint NOT NULL DEFAULT 0
);
SELECT public.offgrid_declare_scope('food', 'meal_link_lock', 'instance');

INSERT INTO food.meal_link_lock (lock_key) VALUES ('instance');
