-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

ALTER TABLE system.update_settings
  ADD COLUMN release_channel text NOT NULL DEFAULT 'stable'
  CHECK (release_channel IN ('stable', 'candidate'));
