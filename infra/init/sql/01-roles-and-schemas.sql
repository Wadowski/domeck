-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

DO $$
DECLARE
  m text;
  modules text[] := ARRAY[
    'identity', 'family', 'access', 'calendar', 'lists', 'notes',
    'files', 'food', 'relations', 'notifications', 'export', 'outbox', 'observability',
    'system'
  ];
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'domeck_migrator') THEN
    CREATE ROLE domeck_migrator NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'domeck_app') THEN
    CREATE ROLE domeck_app NOLOGIN;
  END IF;

  FOREACH m IN ARRAY modules LOOP
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I AUTHORIZATION domeck_migrator', m);
    EXECUTE format('REVOKE ALL ON SCHEMA %I FROM PUBLIC', m);
    EXECUTE format('GRANT USAGE ON SCHEMA %I TO domeck_app', m);
  END LOOP;
END $$;

GRANT CREATE ON SCHEMA public TO domeck_migrator;
