PRAGMA foreign_keys = ON;

INSERT INTO staff_permissions (permission_key, description) VALUES
  ('post:read', 'View department posts and review submissions'),
  ('post:create', 'Create staff posts'),
  ('post:review', 'Approve or reject posts and choose their audience'),
  ('post:withdraw', 'Withdraw own pending posts or archive posts');

INSERT INTO staff_role_permissions (role_key, permission_key)
SELECT 'owner', permission_key
FROM staff_permissions
WHERE permission_key IN (
  'post:read', 'post:create', 'post:review', 'post:withdraw'
);

INSERT INTO staff_role_permissions (role_key, permission_key)
SELECT 'manager', permission_key
FROM staff_permissions
WHERE permission_key IN (
  'post:read', 'post:create', 'post:review', 'post:withdraw'
);

INSERT INTO staff_role_permissions (role_key, permission_key)
VALUES
  ('staff', 'post:read'),
  ('staff', 'post:create'),
  ('staff', 'post:withdraw');

CREATE TABLE social_posts (
  id TEXT PRIMARY KEY,
  department_key TEXT NOT NULL REFERENCES staff_departments(department_key),
  author_clerk_user_id TEXT NOT NULL REFERENCES staff_members(clerk_user_id),
  body TEXT NOT NULL CHECK (length(trim(body)) > 0 AND length(body) <= 2000),
  image_object_key TEXT UNIQUE,
  image_content_type TEXT
    CHECK (image_content_type IS NULL OR image_content_type IN ('image/jpeg', 'image/png', 'image/webp')),
  image_size_bytes INTEGER
    CHECK (image_size_bytes IS NULL OR (image_size_bytes > 0 AND image_size_bytes <= 10485760)),
  image_alt_text TEXT
    CHECK (image_alt_text IS NULL OR (length(trim(image_alt_text)) > 0 AND length(image_alt_text) <= 200)),
  content_policy_confirmed INTEGER NOT NULL CHECK (content_policy_confirmed = 1),
  image_consent_confirmed INTEGER NOT NULL DEFAULT 0
    CHECK (image_consent_confirmed IN (0, 1)),
  visibility TEXT NOT NULL DEFAULT 'staff'
    CHECK (visibility IN ('staff', 'public')),
  status TEXT NOT NULL CHECK (status IN ('pending_review', 'published', 'rejected', 'archived')),
  reviewed_by TEXT REFERENCES staff_members(clerk_user_id),
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (
    (image_object_key IS NULL AND image_content_type IS NULL
      AND image_size_bytes IS NULL AND image_alt_text IS NULL
      AND image_consent_confirmed = 0)
    OR
    (image_object_key IS NOT NULL AND image_content_type IS NOT NULL
      AND image_size_bytes IS NOT NULL AND image_alt_text IS NOT NULL
      AND image_consent_confirmed = 1)
  )
);

CREATE INDEX social_posts_public_feed_idx
  ON social_posts (visibility, status, created_at DESC);
CREATE INDEX social_posts_department_feed_idx
  ON social_posts (department_key, status, visibility, created_at DESC);
CREATE INDEX social_posts_author_status_idx
  ON social_posts (author_clerk_user_id, status);

CREATE TABLE social_post_audit_log (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES social_posts(id),
  actor_clerk_user_id TEXT NOT NULL REFERENCES staff_members(clerk_user_id),
  action TEXT NOT NULL CHECK (action IN ('submitted', 'published', 'rejected', 'withdrawn', 'archived')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX social_post_audit_log_post_idx
  ON social_post_audit_log (post_id, created_at);
