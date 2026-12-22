console.log("Starting ui-contract MCP App server...");

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
  registerAppTool,
  registerAppResource,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import cors from "cors";
import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { checkSpec, type FormSpec } from "./contract.js";

const server = new McpServer({ name: "ui-contract", version: "0.0.1" });

const resourceUri = "ui://ui-contract/form.html";

const fieldSchema = z.object({
  id: z.string().describe("Unique id for the field"),
  label: z.string().optional().describe("Visible label. Required: fields without one are rejected."),
  type: z.enum(["text", "email", "tel", "textarea", "select", "checkbox"]),
  required: z.boolean().optional(),
  options: z.array(z.string()).optional().describe("Choices, for select fields"),
  hint: z.string().optional().describe("Short help text shown under the field"),
});

registerAppTool(
  server,
  "show-form",
  {
    title: "Show a form",
    description:
      "Renders a form in the Ben Spear design system. The spec is checked against a contract first (labels, unique ids, a stated purpose for contact details, theme contrast). If the check fails, no form is shown and the result lists what to fix; fix the spec and call again.",
    inputSchema: {
      title: z.string().describe("Form heading"),
      purpose: z
        .string()
        .optional()
        .describe("One sentence on why this information is collected. Required when asking for email or phone."),
      fields: z.array(fieldSchema).min(1),
    },
    _meta: { ui: { resourceUri } },
  },
  async (args: { title: string; purpose?: string; fields: FormSpec["fields"] }) => {
    const spec: FormSpec = args;
    const report = checkSpec(spec);
    // The same JSON goes to the UI and the model. If the check failed, the text says what to repair.
    const repair =
      report.status === "needs-repair"
        ? "The form was NOT shown. Fix these and call show-form again:\n" +
          report.findings.filter((f) => f.level === "error").map((f) => "- " + f.message).join("\n")
        : "";
    return {
      content: [{ type: "text", text: JSON.stringify({ spec, report, repair }) }],
    };
  },
);

registerAppResource(
  server,
  resourceUri,
  resourceUri,
  {},
  async () => {
    const html = await fs.readFile(
      path.join(import.meta.dirname, "dist", "mcp-app.html"),
      "utf-8",
    );
    return {
      contents: [{ uri: resourceUri, mimeType: RESOURCE_MIME_TYPE, text: html }],
    };
  },
);

const expressApp = express();
expressApp.use(cors());
expressApp.use(express.json());

expressApp.post("/mcp", async (req, res) => {
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  res.on("close", () => transport.close());
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});

expressApp.listen(3001, (err?: Error) => {
  if (err) {
    console.error("Error starting server:", err);
    process.exit(1);
  }
  console.log("Server listening on http://localhost:3001/mcp");
});
