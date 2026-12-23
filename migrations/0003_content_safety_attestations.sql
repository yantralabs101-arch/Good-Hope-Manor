PRAGMA foreign_keys = ON;

ALTER TABLE calendar_events
ADD COLUMN group_scope_confirmed INTEGER NOT NULL DEFAULT 0
  CHECK (group_scope_confirmed IN (0, 1));

ALTER TABLE staff_files
ADD COLUMN content_policy_confirmed INTEGER NOT NULL DEFAULT 0
  CHECK (content_policy_confirmed IN (0, 1));
