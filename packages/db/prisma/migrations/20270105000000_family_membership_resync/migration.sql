-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

WITH current_member AS (
  SELECT family_id, user_id, role
    FROM family.family_member
),
bumped AS (
  INSERT INTO family.membership_version (family_id, user_id, source_version)
  SELECT family_id, user_id, 1
    FROM current_member
  ON CONFLICT (family_id, user_id)
  DO UPDATE SET source_version = family.membership_version.source_version + 1
  RETURNING family_id, user_id, source_version
)
INSERT INTO outbox.event (
  id, type, version, source_version, trace_id, occurred_at, family_id, user_id, payload
)
SELECT gen_random_uuid(),
       'family-member-added-v1',
       1,
       bumped.source_version,
       'family-membership-resync-' || gen_random_uuid()::text,
       now(),
       bumped.family_id,
       NULL,
       jsonb_build_object('userId', bumped.user_id, 'role', current_member.role)
  FROM bumped
  JOIN current_member USING (family_id, user_id);
