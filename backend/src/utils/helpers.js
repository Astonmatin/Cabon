export function sanitizeUser(user) {
  return {
    id:       user._id || user.id,
    username: user.username,
    fullName: user.fullName,
    role:     user.role,
  };
}
