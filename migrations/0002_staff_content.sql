PRAGMA foreign_keys = ON;

CREATE TABLE staff_departments (
  department_key TEXT PRIMARY KEY,
  label TEXT NOT NULL UNIQUE
);

INSERT INTO staff_departments (department_key, label) VALUES
  ('activities', 'Activities'),
  ('kitchen', 'Kitchen'),
  ('housekeeping', 'Housekeeping'),
  ('admin', 'Administration'),
  ('medical', 'Medical'),
  ('personal_care', 'Personal care');

ALTER TABLE staff_members
ADD COLUMN department_key TEXT REFERENCES staff_departments(department_key);

INSERT INTO staff_roles (role_key, label)
VALUES ('manager', 'Manager');

INSERT INTO staff_permissions (permission_key, description) VALUES
  ('calendar:read', 'View department calendar entries'),
  ('calendar:create', 'Create calendar drafts'),
  ('file:read', 'View department files'),
  ('file:upload', 'Upload department files'),
  ('file:edit', 'Edit department file metadata'),
  ('file:publish', 'Publish approved files');

INSERT INTO staff_role_permissions (role_key, permission_key)
SELECT 'owner', permission_key FROM staff_permissions
WHERE permission_key IN (
  'calendar:read', 'calendar:create',
  'file:read', 'file:upload', 'file:edit', 'file:publish'
);

INSERT INTO staff_role_permissions (role_key, permission_key)
SELECT 'manager', permission_key FROM staff_permissions
WHERE permission_key IN (
  'portal:access', 'staff:manage', 'inquiries:read', 'inquiries:manage',
  'calendar:read', 'calendar:create', 'calendar:edit', 'calendar:publish',
  'menu:edit', 'menu:publish', 'notice:edit', 'notice:publish',
  'document:edit', 'document:publish',
  'file:read', 'file:upload', 'file:edit', 'file:publish', 'audit:read'
);

INSERT INTO staff_role_permissions (role_key, permission_key) VALUES
  ('staff', 'calendar:read'),
  ('staff', 'calendar:create'),
  ('staff', 'calendar:edit'),
  ('staff', 'file:read'),
  ('staff', 'file:upload'),
  ('staff', 'file:edit');

CREATE TABLE calendar_events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  department_key TEXT NOT NULL REFERENCES staff_departments(department_key),
  visibility TEXT NOT NULL DEFAULT 'staff'
    CHECK (visibility IN ('staff', 'public')),
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  created_by TEXT NOT NULL REFERENCES staff_members(clerk_user_id),
  updated_by TEXT NOT NULL REFERENCES staff_members(clerk_user_id),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (ends_at > starts_at)
);

CREATE INDEX calendar_events_department_start_idx
  ON calendar_events (department_key, starts_at, status);
CREATE INDEX calendar_events_public_start_idx
  ON calendar_events (visibility, status, starts_at);

CREATE TABLE staff_files (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  department_key TEXT NOT NULL REFERENCES staff_departments(department_key),
  object_key TEXT NOT NULL UNIQUE,
  original_file_name TEXT NOT NULL,
  content_type TEXT NOT NULL
    CHECK (content_type IN ('application/pdf', 'image/jpeg', 'image/png', 'image/webp')),
  image_consent_confirmed INTEGER NOT NULL DEFAULT 0
    CHECK (image_consent_confirmed IN (0, 1)),
  size_bytes INTEGER NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 10485760),
  visibility TEXT NOT NULL DEFAULT 'staff'
    CHECK (visibility IN ('staff', 'public')),
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  created_by TEXT NOT NULL REFERENCES staff_members(clerk_user_id),
  updated_by TEXT NOT NULL REFERENCES staff_members(clerk_user_id),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX staff_files_department_created_idx
  ON staff_files (department_key, created_at, status);
CREATE INDEX staff_files_public_created_idx
  ON staff_files (visibility, status, created_at);

CREATE TABLE staff_audit_log (
  id TEXT PRIMARY KEY,
  actor_clerk_user_id TEXT NOT NULL REFERENCES staff_members(clerk_user_id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('calendar_event', 'staff_file')),
  entity_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX staff_audit_log_entity_idx
  ON staff_audit_log (entity_type, entity_id, created_at);
