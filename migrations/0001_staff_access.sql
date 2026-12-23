PRAGMA foreign_keys = ON;

CREATE TABLE staff_roles (
  role_key TEXT PRIMARY KEY,
  label TEXT NOT NULL UNIQUE
);

CREATE TABLE staff_permissions (
  permission_key TEXT PRIMARY KEY,
  description TEXT NOT NULL
);

CREATE TABLE staff_role_permissions (
  role_key TEXT NOT NULL REFERENCES staff_roles(role_key) ON DELETE CASCADE,
  permission_key TEXT NOT NULL REFERENCES staff_permissions(permission_key) ON DELETE CASCADE,
  PRIMARY KEY (role_key, permission_key)
);

CREATE TABLE staff_members (
  clerk_user_id TEXT PRIMARY KEY,
  role_key TEXT NOT NULL REFERENCES staff_roles(role_key),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX staff_members_role_status_idx
  ON staff_members (role_key, status);

INSERT INTO staff_roles (role_key, label) VALUES
  ('owner', 'Owner'),
  ('staff', 'Staff');

INSERT INTO staff_permissions (permission_key, description) VALUES
  ('portal:access', 'Access the staff portal'),
  ('staff:manage', 'Manage staff access'),
  ('inquiries:read', 'View tour inquiries'),
  ('inquiries:manage', 'Update tour inquiries'),
  ('calendar:edit', 'Edit activity calendar drafts'),
  ('calendar:publish', 'Publish activity calendar entries'),
  ('menu:edit', 'Edit menu drafts'),
  ('menu:publish', 'Publish menu content'),
  ('notice:edit', 'Edit notice drafts'),
  ('notice:publish', 'Publish general notices'),
  ('document:edit', 'Edit facility document metadata'),
  ('document:publish', 'Publish approved public documents'),
  ('audit:read', 'View staff activity audit records');

INSERT INTO staff_role_permissions (role_key, permission_key)
SELECT 'owner', permission_key FROM staff_permissions;

INSERT INTO staff_role_permissions (role_key, permission_key) VALUES
  ('staff', 'portal:access');
