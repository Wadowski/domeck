-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

DO $$
BEGIN
  EXECUTE format('ALTER DATABASE %I OWNER TO domeck_migrator', current_database());
  EXECUTE 'ALTER FUNCTION public.domeck_declare_scope(text, text, text) OWNER TO domeck_migrator';
END $$;
