import { githubFake } from "./data/github-fake";
import { savedYears } from "./data/saved-years-local";
import { isValidLogin } from "./domain/login";
import type { GitHubSource } from "./domain/ports";
import { total, activeDays } from "./domain/stats";
import {
  renderError,
  renderForm,
  renderLoading,
  renderNotFound,
  renderSavedYears,
  renderYear,
} from "./ui/render";
import { navigate, startRouter, type Params } from "./ui/router";

// main.ts är den enda filen som känner till alla delar.
// Här väljs adaptrarna, och här kopplas vägarna till vyerna.

// Än så länge finns bara den falska adaptern. När ni har skrivit den riktiga
// väljer ni mellan dem här, till exempel med ?live i adressen:
//
//   const live = new URLSearchParams(location.search).has("live");
//   const github: GitHubSource = live ? githubLive : githubFake;
//
// Samma sak gäller skribenten.
const github: GitHubSource = githubFake;

function findApp(): HTMLElement {
  const element = document.querySelector<HTMLElement>("#app");
  if (!element) throw new Error("Hittar inte #app i index.html.");
  return element;
}

const app = findApp();

// --- Vägen "/": formuläret ---

function showForm(): void {
  renderForm(app, goToYear);
}

// Formuläret anropar den här när användaren har skrivit ett namn.
function goToYear(login: string): void {
  navigate(`/u/${encodeURIComponent(login)}`);
}

// --- Vägen "/u/:login": någons år ---

async function showYear(params: Params): Promise<void> {
  // Adressen är data utifrån. Ett ogiltigt namn ger "Sidan finns inte".
  const login = params.login;
  if (!isValidLogin(login)) return showNotFound();

  renderLoading(app, "Loading your year overview…");
  try {
    const year = await github.getYear(login);
    // Totalen räknas ut från funktionen total som är
    // importerad från stats.ts
    const recap = {
      login: year.login,
      total: total(year.days),
      activeDays: activeDays(year.days),
    };
    renderYear(app, recap, () => savedYears.save(recap));
  } catch (error) {
    renderError(
      app,
      error instanceof Error ? error.message : "Could not load the year overview.",
    );
  }
}

function showSavedYears(): void {
  try {
    renderSavedYears(app, savedYears.list());
  } catch {
    renderError(app, "Saved years are unavailable in this browser.");
  }
}

// --- Allt annat ---

function showNotFound(): void {
  renderNotFound(app);
}

// Vägarna. Routern kör vyn för den väg som matchar adressen.
startRouter(
  [
    { path: "/", view: showForm },
    { path: "/sparade", view: showSavedYears },
    { path: "/u/:login", view: showYear },
  ],
  showNotFound,
);
