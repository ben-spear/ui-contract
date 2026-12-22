# Care-based agentic experience standard

An open standard for interfaces that AI systems generate for people.

AI tools can now build dashboards, widgets and whole applications in seconds. That makes interfaces faster to produce and easier to get wrong: inaccessible, misleading, or careless with people's data. This project defines what a generated interface must guarantee, and provides tools to check it.

**Status: early draft.** The specification is a first draft and nothing here is stable. Expect breaking changes. Contributions and criticism are welcome.

## What this project will contain

1. **A contract specification.** A plain-language and machine-readable description of what a generated interface must guarantee: accessibility (mapped to WCAG 2.2), usability, honesty and data hygiene.
2. **A validator.** A tool that checks a generated interface against the contract, reports what fails and why, and supports a repair pass.
3. **Reference components.** A small set of components that satisfy the contract, as working examples (3–5 in the first phase).
4. **An open evaluation set.** A public set of human-rated consumer prompts for testing how well different models and generators meet the contract.

## What "care-based" means here

- **Accessible by default.** Every component carries an accessibility contract. A generated interface that cannot meet it is flagged, not shipped quietly.
- **Honest.** Charts do not mislead, calculations can be inspected, data sources are shown, and anything outside the guarantees is labeled unverified.
- **Respectful of data.** Interfaces collect and display only what the person's request needs, and say what happens to it.
- **The person's request comes first.** Suggestions for things the person may have missed are optional, dismissible and explained. They never replace what was asked for.

## Where "care" comes from

The word is borrowed from the politics and ethics of care: the idea, associated with Joan Tronto and with care ethics more broadly, that care is a practice that maintains, continues and repairs a shared world, grounded in interdependence rather than abstract rules. Design work that builds on it includes *Care and Design* (Imrie and Kullman, 2016) and the Designing for Care approach (*Science and Engineering Ethics*, 2023). Three consequences shape this project:

- **Care is situated.** Criteria in the standard should be checked against specific people and contexts, not applied as universal rules.
- **Care includes repair.** The standard looks at how a generated interface handles failure, correction and feedback over time, not only at its first output. Review is a loop, not a single pass/fail gate.
- **A checklist can perform care without enacting it.** Critics of design's use of the word warn against turning care into a method or a buzzword. So criteria should be tied to observable outcomes for the people affected, and the project should say where it cannot show that.

An open question is who bears the labor of care when AI agents build interfaces. If the standard does not name that cost, people will absorb it unseen.

## What this project is not

- Not a design system you must adopt. The standard sits beside whatever components or generators you use.
- Not tied to one model or vendor. The validator and evaluation set are meant to work across models and across protocols for generated interfaces.
- Not finished. See the open questions below.

## Open questions

- How far can honesty be checked by machine, and where does a human reviewer have to decide?
- How should user-invented components be admitted? The current idea is that they meet the same contract, run in a sandbox, and can later be promoted to a shared catalog.
- How should the standard relate to existing protocols for generated interfaces?

## Repository layout (planned)

```
spec/         the draft specification
validator/    the validator
components/   reference components
evals/        the evaluation set and results
docs/         background and design notes
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). How decisions are made is described in [GOVERNANCE.md](GOVERNANCE.md), and who funds the work is disclosed in [FUNDING.md](FUNDING.md).

## License

Code is released under the Apache License 2.0. The specification text is released under CC BY 4.0. See the `LICENSE` file for the code and `LICENSE-SPEC` for the specification.

## Maintainer

Ben Spear, product design leader, Providence, Rhode Island. benspear.design

## Run the first example (early draft)

An MCP App that renders a form in a design system's tokens inside Claude, after checking the form against a small contract. Current theme: benspear.design (`src/tokens.json`).

```bash
npm install @modelcontextprotocol/ext-apps @modelcontextprotocol/sdk zod
npm install -D typescript vite vite-plugin-singlefile express cors @types/express @types/cors @types/node tsx
npm run check    # test the contract with no server
npm run build && npm run serve    # serves http://localhost:3001/mcp
```

To try it in Claude, tunnel it (`npx cloudflared tunnel --url http://localhost:3001`) and add the URL under Settings, Connectors, Add custom connector. Custom connectors need a paid Claude plan.

The contract today (`contract.ts`): every field has a label, field ids are unique, contact details come with a stated purpose, and the theme's text colors meet 4.5:1 contrast. If a check fails, the form is not shown and the result tells Claude what to fix.
