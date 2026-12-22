import { App } from "@modelcontextprotocol/ext-apps";
import "./tokens.css";
import "./theme.css";

interface Field {
  id: string;
  label?: string;
  type: string;
  required?: boolean;
  options?: string[];
  hint?: string;
}
interface Payload {
  spec: { title: string; purpose?: string; fields: Field[] };
  report: { status: "ok" | "needs-repair"; findings: { id: string; level: string; message: string }[]; passed: string[] };
  repair: string;
}

const root = document.getElementById("root")!;
const app = new App({ name: "ui-contract form", version: "0.0.1" });
app.connect();

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, text?: string) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text !== undefined) e.textContent = text;
  return e;
}

function renderReport(p: Payload): HTMLElement {
  const box = el("section", { class: "report", "aria-labelledby": "report-h" });
  box.append(el("h2", { id: "report-h" }, p.report.status === "ok" ? "Contract check: passed" : "Contract check: needs repair"));
  const ul = el("ul");
  p.report.passed.forEach((t) => ul.append(el("li", {}, "Passed: " + t)));
  p.report.findings.forEach((f) => ul.append(el("li", {}, (f.level === "error" ? "Problem: " : "Note: ") + f.message)));
  box.append(ul);
  return box;
}

function renderForm(p: Payload): HTMLElement {
  const form = el("form", { novalidate: "" });
  form.append(el("h1", {}, p.spec.title));
  if (p.spec.purpose) form.append(el("p", { id: "purpose", class: "purpose" }, p.spec.purpose));

  for (const f of p.spec.fields) {
    const wrap = el("div", { class: "field" });
    const label = el("label", { for: f.id }, (f.label ?? f.id) + (f.required ? " (required)" : ""));
    let input: HTMLElement;
    if (f.type === "textarea") input = el("textarea", { id: f.id, name: f.id, rows: "4" });
    else if (f.type === "select") {
      input = el("select", { id: f.id, name: f.id });
      (f.options ?? []).forEach((o) => input.append(el("option", { value: o }, o)));
    } else if (f.type === "checkbox") {
      input = el("input", { id: f.id, name: f.id, type: "checkbox" });
      wrap.classList.add("checkbox");
    } else {
      input = el("input", { id: f.id, name: f.id, type: f.type });
      if (f.type === "email") input.setAttribute("autocomplete", "email");
      if (f.type === "tel") input.setAttribute("autocomplete", "tel");
    }
    if (f.required) input.setAttribute("aria-required", "true");
    const describedBy: string[] = [];
    if (f.hint) {
      const h = el("p", { id: f.id + "-hint", class: "hint" }, f.hint);
      describedBy.push(h.id);
      wrap.append(f.type === "checkbox" ? input : label);
      if (f.type === "checkbox") wrap.append(label);
      else wrap.append(input);
      wrap.append(h);
    } else {
      wrap.append(f.type === "checkbox" ? input : label);
      wrap.append(f.type === "checkbox" ? label : input);
    }
    if (p.spec.purpose && (f.type === "email" || f.type === "tel")) describedBy.push("purpose");
    if (describedBy.length) input.setAttribute("aria-describedby", describedBy.join(" "));
    form.append(wrap);
  }

  const status = el("p", { role: "status", class: "status" });
  const btn = el("button", { type: "submit" }, "Submit");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    // Demo only: nothing is sent anywhere.
    status.textContent = "Demo only: nothing was sent or stored.";
  });
  form.append(btn, status);
  return form;
}

function parse(result: { content?: { type: string; text?: string }[] }): Payload | null {
  const text = result.content?.find((c) => c.type === "text")?.text;
  if (!text) return null;
  try {
    return JSON.parse(text) as Payload;
  } catch {
    return null;
  }
}

app.ontoolresult = (result) => {
  const p = parse(result as { content?: { type: string; text?: string }[] });
  root.replaceChildren();
  if (!p) {
    root.append(el("p", {}, "The result could not be read, so nothing is shown."));
    return;
  }
  if (p.report.status === "needs-repair") {
    // Refuse to render. Say why, in words.
    root.append(el("h1", {}, "This form was not shown"));
    root.append(el("p", {}, "It did not pass the contract check. Claude can fix it and try again."));
    root.append(renderReport(p));
    return;
  }
  root.append(renderForm(p));
  root.append(renderReport(p));
};
