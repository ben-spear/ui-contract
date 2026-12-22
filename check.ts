// Quick local test of the contract, no server needed: npm run check
import { checkSpec } from "./contract.js";

const bad = checkSpec({
  title: "Get in touch",
  fields: [
    { id: "name", label: "Your name", type: "text", required: true },
    { id: "email", type: "email" },
    { id: "email", label: "Email", type: "email" },
  ],
});
console.log("BAD SPEC ->", bad.status);
bad.findings.forEach((f) => console.log(" ", f.level, f.id, "-", f.message));

const good = checkSpec({
  title: "Get in touch",
  purpose: "So Ben can reply to your message. Nothing else is stored.",
  fields: [
    { id: "name", label: "Your name", type: "text", required: true },
    { id: "email", label: "Email", type: "email", required: true },
    { id: "msg", label: "Message", type: "textarea" },
  ],
});
console.log("GOOD SPEC ->", good.status);
good.passed.forEach((p) => console.log("  passed:", p));
good.findings.forEach((f) => console.log(" ", f.level, f.id, "-", f.message));
