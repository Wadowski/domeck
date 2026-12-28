-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE TABLE lists.folder (
  folder_id  uuid        PRIMARY KEY,
  parent_id  uuid,
  family_id  uuid,
  user_id    uuid,
  owner_id   uuid        GENERATED ALWAYS AS (COALESCE(family_id, user_id)) STORED,
  name       text        NOT NULL CHECK (
    char_length(name) BETWEEN 1 AND 100
    AND name !~ '[/\\]'
    AND name NOT IN ('.', '..')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  CHECK (parent_id IS NULL OR parent_id <> folder_id),
  UNIQUE (folder_id, owner_id),
  FOREIGN KEY (parent_id, owner_id) REFERENCES lists.folder (folder_id, owner_id)
);
SELECT public.offgrid_declare_scope('lists', 'folder', 'family-or-user');
CREATE UNIQUE INDEX folder_name_per_parent_idx
  ON lists.folder (owner_id, COALESCE(parent_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(name))
  WHERE deleted_at IS NULL;
CREATE INDEX folder_children_idx ON lists.folder (owner_id, parent_id);

CREATE POLICY folder_family_member_access ON lists.folder
  FOR ALL
  USING (family_id IS NOT NULL AND lists.is_family_member(family_id))
  WITH CHECK (family_id IS NOT NULL AND lists.is_family_member(family_id));

ALTER TABLE lists.list
  ADD COLUMN folder_id uuid,
  ADD COLUMN folder_trashed_at timestamptz,
  ADD CONSTRAINT list_folder_fkey FOREIGN KEY (folder_id, owner_id) REFERENCES lists.folder (folder_id, owner_id);
CREATE INDEX list_folder_idx ON lists.list (folder_id) WHERE folder_id IS NOT NULL;

CREATE OR REPLACE FUNCTION lists.can_insert_list_share(p_list_id uuid, p_shared_with_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = lists, pg_temp
AS $fn$
  SELECT EXISTS (
    SELECT 1
      FROM lists.list l
     WHERE l.list_id = p_list_id
       AND l.deleted_at IS NULL
       AND l.folder_trashed_at IS NULL
       AND p_shared_with_user_id IS DISTINCT FROM NULLIF(current_setting('app.user_id', true), '')::uuid
       AND (
         (l.user_id IS NOT NULL AND l.user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
         OR (
           l.family_id IS NOT NULL
           AND lists.is_family_member(l.family_id)
           AND NOT EXISTS (
             SELECT 1 FROM lists.family_membership m
              WHERE m.family_id = l.family_id
                AND m.user_id = p_shared_with_user_id
                AND m.is_member
           )
         )
       )
  );
$fn$;

DROP POLICY list_sharee_read ON lists.list;

CREATE POLICY list_sharee_read ON lists.list
  FOR SELECT
  USING (
    deleted_at IS NULL
    AND folder_trashed_at IS NULL
    AND EXISTS (
      SELECT 1 FROM lists.list_access s
       WHERE s.list_id = list.list_id
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  );

DROP POLICY list_sharee_edit ON lists.list;

CREATE POLICY list_sharee_edit ON lists.list
  FOR UPDATE
  USING (
    deleted_at IS NULL
    AND folder_trashed_at IS NULL
    AND EXISTS (
      SELECT 1 FROM lists.list_access s
       WHERE s.list_id = list.list_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  )
  WITH CHECK (
    deleted_at IS NULL
    AND folder_trashed_at IS NULL
    AND EXISTS (
      SELECT 1 FROM lists.list_access s
       WHERE s.list_id = list.list_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  );

CREATE OR REPLACE FUNCTION lists.guard_list_update() RETURNS trigger
  LANGUAGE plpgsql
  AS $fn$
  DECLARE
    caller_user_id uuid := NULLIF(current_setting('app.user_id', true), '')::uuid;
  BEGIN
    IF (OLD.user_id IS NOT NULL AND OLD.user_id = caller_user_id)
       OR (OLD.family_id IS NOT NULL AND lists.is_family_member(OLD.family_id)) THEN
      RETURN NEW;
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM lists.list_access s
       WHERE s.list_id = OLD.list_id AND s.shared_with_user_id = caller_user_id
    ) THEN
      RETURN NEW;
    END IF;
    IF NEW.list_id <> OLD.list_id
       OR NEW.family_id IS DISTINCT FROM OLD.family_id
       OR NEW.user_id IS DISTINCT FROM OLD.user_id
       OR NEW.list_type <> OLD.list_type
       OR NEW.archived <> OLD.archived
       OR NEW.deleted_at IS DISTINCT FROM OLD.deleted_at
       OR NEW.folder_id IS DISTINCT FROM OLD.folder_id
       OR NEW.folder_trashed_at IS DISTINCT FROM OLD.folder_trashed_at
       OR NEW.created_at <> OLD.created_at
       OR NEW.version <> OLD.version + 1 THEN
      RAISE EXCEPTION 'a shared editor may change only the title'
        USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END;
  $fn$;

DROP POLICY item_sharee_read ON lists.item;

CREATE POLICY item_sharee_read ON lists.item
  FOR SELECT
  USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1
        FROM lists.list_access s
        JOIN lists.list l ON l.list_id = s.list_id AND l.deleted_at IS NULL AND l.folder_trashed_at IS NULL
       WHERE s.list_id = item.list_id
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  );

DROP POLICY item_sharee_insert ON lists.item;

CREATE POLICY item_sharee_insert ON lists.item
  FOR INSERT
  WITH CHECK (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1
        FROM lists.list_access s
        JOIN lists.list l ON l.list_id = s.list_id AND l.deleted_at IS NULL AND l.folder_trashed_at IS NULL
       WHERE s.list_id = item.list_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
         AND l.family_id IS NOT DISTINCT FROM item.family_id
         AND l.user_id IS NOT DISTINCT FROM item.user_id
    )
  );

DROP POLICY item_sharee_edit ON lists.item;

CREATE POLICY item_sharee_edit ON lists.item
  FOR UPDATE
  USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1
        FROM lists.list_access s
        JOIN lists.list l ON l.list_id = s.list_id AND l.deleted_at IS NULL AND l.folder_trashed_at IS NULL
       WHERE s.list_id = item.list_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  )
  WITH CHECK (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1
        FROM lists.list_access s
        JOIN lists.list l ON l.list_id = s.list_id AND l.deleted_at IS NULL AND l.folder_trashed_at IS NULL
       WHERE s.list_id = item.list_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
         AND l.family_id IS NOT DISTINCT FROM item.family_id
         AND l.user_id IS NOT DISTINCT FROM item.user_id
    )
  );

DROP POLICY item_mention_sharee_read ON lists.item_mention;

CREATE POLICY item_mention_sharee_read ON lists.item_mention
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM lists.item i
        JOIN lists.list l ON l.list_id = i.list_id AND l.folder_trashed_at IS NULL
       WHERE i.item_id = item_mention.item_id
         AND i.deleted_at IS NULL
    )
  );

DROP POLICY item_mention_sharee_insert ON lists.item_mention;

CREATE POLICY item_mention_sharee_insert ON lists.item_mention
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
        FROM lists.item i
        JOIN lists.list_access s ON s.list_id = i.list_id
        JOIN lists.list l ON l.list_id = i.list_id AND l.folder_trashed_at IS NULL
       WHERE i.item_id = item_mention.item_id
         AND i.deleted_at IS NULL
         AND i.family_id IS NOT DISTINCT FROM item_mention.family_id
         AND i.user_id IS NOT DISTINCT FROM item_mention.user_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  );

DROP POLICY item_mention_sharee_delete ON lists.item_mention;

CREATE POLICY item_mention_sharee_delete ON lists.item_mention
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1
        FROM lists.item i
        JOIN lists.list_access s ON s.list_id = i.list_id
        JOIN lists.list l ON l.list_id = i.list_id AND l.folder_trashed_at IS NULL
       WHERE i.item_id = item_mention.item_id
         AND i.deleted_at IS NULL
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  );

DROP POLICY list_mention_sharee_read ON lists.list_mention;

CREATE POLICY list_mention_sharee_read ON lists.list_mention
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM lists.list l
       WHERE l.list_id = list_mention.list_id
         AND l.deleted_at IS NULL
         AND l.folder_trashed_at IS NULL
    )
  );

DROP POLICY list_mention_sharee_insert ON lists.list_mention;

CREATE POLICY list_mention_sharee_insert ON lists.list_mention
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM lists.list_access s
       WHERE s.list_id = list_mention.list_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
    AND EXISTS (
      SELECT 1 FROM lists.list l
       WHERE l.list_id = list_mention.list_id
         AND l.deleted_at IS NULL
         AND l.folder_trashed_at IS NULL
         AND l.family_id IS NOT DISTINCT FROM list_mention.family_id
         AND l.user_id IS NOT DISTINCT FROM list_mention.user_id
    )
  );

DROP POLICY list_mention_sharee_delete ON lists.list_mention;

CREATE POLICY list_mention_sharee_delete ON lists.list_mention
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM lists.list_access s
        JOIN lists.list l ON l.list_id = s.list_id AND l.folder_trashed_at IS NULL
       WHERE s.list_id = list_mention.list_id
         AND s.access_type = 'edit'
         AND s.shared_with_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
  );
