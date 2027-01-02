const envUrl = import.meta.env.VITE_API_URL;

export const API_URL = envUrl
  ? envUrl
  : import.meta.env.DEV
    ? "http://localhost:3000"
    : "";

export function isAdminUser(user) {
  const adminEmail = import.meta.env.VITE_ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(
    adminEmail &&
      typeof user?.email === "string" &&
      user.email.trim().toLowerCase() === adminEmail
  );
}