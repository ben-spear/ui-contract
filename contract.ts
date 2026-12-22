// The contract: checks that run BEFORE any interface is shown.
// Early draft. Each check is small, observable and tied to something a person would notice.
import tokens from "./src/tokens.json" with { type: "json" };

export type FieldType = "text" | "email" | "tel" | "textarea" | "select" | "checkbox";

export interface FieldSpec {
  id: string;
  label?: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  hint?: string;
}

export interface FormSpec {
  title: string;
  purpose?: string; // why this information is being collected
  fields: FieldSpec[];
}

export interface Finding {
  id: string;
  level: "error" | "note";
  message: string; // plain words, addressed to whoever generated the spec
}

export interface Report {
  status: "ok" | "needs-repair";
  findings: Finding[];
  passed: string[];
}

// WCAG relative luminance and contrast ratio
function lin(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}
function luminance(hex: string): number {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export function checkSpec(spec: FormSpec): Report {
  const findings: Finding[] = [];
  const passed: string[] = [];

  // 1. Every field has a visible label.
  const unlabeled = spec.fields.filter((f) => !f.label || !f.label.trim());
  if (unlabeled.length) {
    findings.push({
      id: "labels",
      level: "error",
      message: `These fields have no label: ${unlabeled.map((f) => f.id).join(", ")}. Add a plain-language label to each.`,
    });
  } else passed.push("Every field has a label.");

  // 2. Field ids are unique (labels and descriptions are tied to ids).
  const ids = spec.fields.map((f) => f.id);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) {
    findings.push({
      id: "unique-ids",
      level: "error",
      message: `Duplicate field ids: ${[...new Set(dupes)].join(", ")}. Give each field its own id.`,
    });
  } else passed.push("Field ids are unique.");

  // 3. Data hygiene: personal contact details need a stated purpose.
  const personal = spec.fields.filter((f) => f.type === "email" || f.type === "tel");
  if (personal.length && !(spec.purpose && spec.purpose.trim())) {
    findings.push({
      id: "purpose",
      level: "error",
      message: `The form asks for ${personal.map((f) => f.label || f.id).join(", ")} but does not say why. Add a one-sentence "purpose" saying what the information is used for.`,
    });
  } else passed.push(personal.length ? "Contact details come with a stated purpose." : "No personal contact details requested.");

  // 4. Select fields need options.
  const emptySelects = spec.fields.filter((f) => f.type === "select" && !(f.options && f.options.length));
  if (emptySelects.length) {
    findings.push({
      id: "options",
      level: "error",
      message: `Select fields with no options: ${emptySelects.map((f) => f.id).join(", ")}.`,
    });
  } else passed.push("Select fields have options.");

  // 5. The theme itself: text pairs used by the renderer meet WCAG AA (4.5:1).
  const c = tokens.color;
  const pairs: [string, string, string][] = [
    [c.text, c.background, "body text on background"],
    [c.accent, c.background, "links and accents on background"],
    [c.background, c.accent, "button label on accent"],
  ];
  const weak = pairs.filter(([fg, bg]) => contrast(fg, bg) < 4.5);
  if (weak.length) {
    findings.push({
      id: "theme-contrast",
      level: "error",
      message: `Theme pairs below 4.5:1: ${weak.map((w) => w[2]).join("; ")}.`,
    });
  } else passed.push("Theme text and button colors meet 4.5:1 contrast.");

  // Note (not an error): the muted gray is only safe for large text.
  const mutedRatio = contrast(c.textMuted, c.background);
  if (mutedRatio < 4.5) {
    findings.push({
      id: "muted-large-only",
      level: "note",
      message: `The muted gray is ${mutedRatio.toFixed(2)}:1 on the background. The renderer uses it only for large headings, never for field hints or body text.`,
    });
  }

  return {
    status: findings.some((f) => f.level === "error") ? "needs-repair" : "ok",
    findings,
    passed,
  };
}
