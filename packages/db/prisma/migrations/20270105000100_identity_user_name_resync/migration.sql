-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

INSERT INTO outbox.event (
  id, type, version, source_version, trace_id, occurred_at, family_id, user_id, payload
)
SELECT gen_random_uuid(),
       'user-profile-updated-v1',
       1,
       account.display_name_version,
       'identity-name-resync-' || gen_random_uuid()::text,
       now(),
       NULL,
       account.user_id,
       jsonb_build_object('userId', account.user_id, 'displayName', account.display_name)
  FROM identity.user_account AS account;
