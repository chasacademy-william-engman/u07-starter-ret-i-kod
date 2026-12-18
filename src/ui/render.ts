import { isValidLogin } from "../domain/login";
import type { SavedYear } from "../domain/ports";

// Det som syns på sidan. UI:t vet inte varifrån datan kommer.
// Text utifrån sätts med textContent, aldrig med innerHTML.

// Hjälpfunktioner
function text(tag: string, content: string): HTMLElement {
  const element = document.createElement(tag);
  element.textContent = content;
  return element;
}

function link(content: string, href: string): HTMLAnchorElement {
  const element = document.createElement("a");
  element.textContent = content;
  element.href = href;
  return element;
}

// Endast statisk HTML i mallarna. Dynamiska värden sätts med textContent.
export function renderForm(
  root: HTMLElement,
  onSubmit: (login: string) => void,
): void {
  const input = document.createElement("input");
  input.name = "login";
  input.required = true;
  input.autocomplete = "off";

  const label = text("label", "GitHub username");
  const field = document.createElement("span");
  field.className = "field";
  field.append(input);
  label.append(field);

  const form = document.createElement("form");
  form.noValidate = true;
  const button = text("button", "View Wrapped");
  const error = text("p", "");
  error.id = "username-error";
  error.className = "error";
  error.setAttribute("role", "alert");
  form.append(label, button, error);
  input.addEventListener("input", () => {
    error.textContent = "";
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const login = input.value.trim();
    if (!isValidLogin(login)) {
      error.textContent = login.length === 0
        ? "Enter your GitHub username."
        : login.length > 39
          ? "Use 39 characters or fewer."
          : !/^[a-z0-9]/i.test(login)
            ? "Start with a letter or number."
            : "Use only letters, numbers, and hyphens.";
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", error.id);
      input.focus();
      return;
    }
    onSubmit(login);
  });

  const home = document.createElement("section");
  home.className = "home";
  home.innerHTML = `
    <div>
      <h1>Your year<br />in code<span>.</span></h1>
      <p>Enter your GitHub username to see your 2026 Wrapped.</p>
    </div>
    <figure>
      <img src="/bear.svg" alt="Space Bear typing on a laptop with code on the screen" />
      <figcaption>Space Bear <span>2026</span></figcaption>
    </figure>
  `;
  home.querySelector("figure")!.before(form);
  root.replaceChildren(home);
  input.focus();
}

export function renderYear(
  root: HTMLElement,
  { login, total, activeDays }: SavedYear,
  onSave: () => void,
): void {
  const recap = document.createElement("article");
  recap.innerHTML = `
    <header>
      <h1><span>2026</span> in code</h1>
      <div class="meta">
        <p><span>GitHub username: <bdi></bdi></span><span>Jan 1 – Dec 31</span></p>
        <p>All usernames show the same statistics.</p>
      </div>
    </header>
    <section class="total">
      <div>
        <h2>Total contributions</h2>
        <p class="number"></p>
      </div>
      <img src="/recap.svg" alt="" />
    </section>
    <section class="highlights">
      <h2>GitHub activity</h2>
      <dl>
        <dt>Active days</dt>
        <dd class="number"></dd>
      </dl>
    </section>
  `;
  recap.querySelector("bdi")!.textContent = login;
  recap.querySelector("p.number")!.textContent = String(total);
  recap.querySelector("dd")!.textContent = `${activeDays} days`;
  const actions = document.createElement("div");
  actions.className = "recap-actions";
  const save = document.createElement("button");
  save.type = "button";
  save.className = "save-button";
  save.textContent = "Save year";
  const status = text("p", "");
  status.className = "save-status";
  status.setAttribute("role", "status");
  save.addEventListener("click", () => {
    try {
      onSave();
      status.textContent = "Saved in this browser.";
    } catch {
      status.textContent = "Could not save this year. Check that your browser allows local storage.";
    }
  });
  actions.append(save, link("Start over", "#/"));
  recap.append(actions, status);
  root.replaceChildren(recap);
}

export function renderSavedYears(root: HTMLElement, years: SavedYear[]): void {
  const section = document.createElement("section");
  section.className = "saved-years";
  section.append(text("h1", "Saved years"));
  const newRecap = link("New overview", "#/");
  newRecap.className = "primary-link";

  if (years.length === 0) {
    const empty = document.createElement("div");
    empty.className = "saved-empty";
    empty.append(
      text("h2", "No saved years yet"),
      text("p", "Select Save year on any overview."),
      newRecap,
    );
    section.append(empty);
  } else {
    const list = document.createElement("ul");
    for (const { login, total, activeDays } of years) {
      const row = document.createElement("li");
      const summary = document.createElement("div");
      summary.append(
        text("h2", `GitHub username: ${login} · 2026`),
        text("p", `${total} contributions · ${activeDays} active days`),
      );
      row.append(summary, link("View overview", `#/u/${encodeURIComponent(login)}`));
      list.append(row);
    }
    section.append(list, newRecap);
  }
  root.replaceChildren(section);
}

export function renderLoading(root: HTMLElement, message: string): void {
  root.replaceChildren(text("p", message));
}

export function renderError(root: HTMLElement, message: string): void {
  const error = text("p", message);
  error.className = "error";
  root.replaceChildren(
    text("h1", "Something went wrong"),
    error,
    link("Go home", "#/"),
  );
}

export function renderNotFound(root: HTMLElement): void {
  root.replaceChildren(
    text("h1", "Page not found"),
    link("Go home", "#/"),
  );
}
