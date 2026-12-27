-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

INSERT INTO outbox.event (id, type, version, source_version, trace_id, occurred_at, family_id, user_id, payload)
SELECT gen_random_uuid(), 'user-profile-synced-v1', 1, display_name_version, 'user-profile-sync', now(),
       NULL, user_id, jsonb_build_object('userId', user_id, 'displayName', display_name)
  FROM identity.user_account;
