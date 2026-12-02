export function editingPermissions(user, capabilities, expires = Infinity, now = Date.now()) {
  const privileges = user?.privileges || [];
  const allowed = Boolean(
    user &&
    expires > now &&
    (user.role === 'org_admin' ||
      privileges.includes('features:user:edit') ||
      privileges.includes('features:user:fullEdit')),
  );
  const ops = capabilities?.operations;
  return {
    add: allowed && ops?.supportsAdd === true,
    update: allowed && ops?.supportsUpdate === true,
    delete: allowed && ops?.supportsDelete === true,
  };
}
