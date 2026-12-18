import { isValidLogin } from "../domain/login";
import type { SavedYear, SavedYears } from "../domain/ports";

const key = "aret-i-kod:saved-years";

function isSavedYear(value: unknown): value is SavedYear {
  if (typeof value !== "object" || value === null) return false;
  const { login, total, activeDays } = value as Partial<SavedYear>;
  return typeof login === "string" && isValidLogin(login) &&
    typeof total === "number" && Number.isSafeInteger(total) && total >= 0 &&
    typeof activeDays === "number" && Number.isInteger(activeDays) &&
    activeDays >= 0 && activeDays <= 365 && activeDays <= total;
}

function list(): SavedYear[] {
  const stored = localStorage.getItem(key);
  if (stored === null) return [];
  let value: unknown;
  try {
    value = JSON.parse(stored);
  } catch {
    return [];
  }
  return Array.isArray(value) ? value.filter(isSavedYear) : [];
}

export const savedYears: SavedYears = {
  list,
  save(year) {
    const others = list().filter(
      (saved) => saved.login.toLowerCase() !== year.login.toLowerCase(),
    );
    localStorage.setItem(key, JSON.stringify([year, ...others]));
  },
};
