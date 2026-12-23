DELETE FROM staff_role_permissions
WHERE role_key = 'manager'
  AND permission_key NOT IN (
    'portal:access',
    'calendar:read',
    'calendar:create',
    'calendar:edit',
    'calendar:publish',
    'file:read',
    'file:upload',
    'file:edit',
    'file:publish'
  );
