-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

INSERT INTO calendar.event_reminder (reminder_id, event_id, user_id, remind_at, offset_minutes)
SELECT gen_random_uuid(), event.event_id, link.user_id, event.starts_at, 0
FROM calendar.source_link AS link
JOIN calendar.calendar_event AS event ON event.event_id = link.event_id
WHERE link.source_type = 'food-meal-plan-item'
  AND link.sub_key = 'meal'
  AND event.starts_at > now()
ON CONFLICT DO NOTHING;
