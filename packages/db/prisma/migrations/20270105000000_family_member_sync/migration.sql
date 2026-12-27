-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

INSERT INTO outbox.event (id, type, version, source_version, trace_id, occurred_at, family_id, user_id, payload)
SELECT gen_random_uuid(), 'family-member-synced-v1', 1, v.source_version, 'family-member-sync', now(),
       m.family_id, NULL, jsonb_build_object('userId', m.user_id, 'role', m.role)
  FROM family.family_member m
  JOIN family.membership_version v USING (family_id, user_id);
