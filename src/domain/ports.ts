import type { Year } from "./year";

// Portarna: vad appen behöver från omvärlden. Bara typer, inget hur.
// En adapter i data/ är ett objekt som uppfyller en av typerna.

export type GitHubSource = {
  getYear(login: string): Promise<Year>;
};

// Skribenten får meningar med fakta som appen har räknat fram,
// och skriver en kort text om året utifrån dem.
export type Writer = {
  write(facts: string[]): Promise<string>;
};

export type SavedYear = {
  login: string;
  total: number;
  activeDays: number;
};

export type SavedYears = {
  list(): SavedYear[];
  save(year: SavedYear): void;
};
