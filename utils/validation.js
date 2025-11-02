export const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || "").trim());
export const isValidPassword = (v) => {
  const s = String(v || "");
  return s.length >= 6 && /[a-z]/.test(s) && /[A-Z]/.test(s) && /\d/.test(s);
};