#!/usr/bin/env node
import { classify } from "./classify.js";

async function readStdin(): Promise<string> {
  if (process.stdin.isTTY) return "";
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString("utf8");
}

function printHelp(): void {
  process.stdout.write(
    [
      "triage — deterministic regex intent classifier",
      "",
      "Usage:",
      "  triage \"utterance\"          classify the argument",
      "  echo \"text\" | triage         classify stdin",
      "  triage --help                show this help",
      "",
      "Output: JSON with {label, confidence, hits}",
      "",
      "Labels: directive | constraint | question | preference | exploration",
      "",
    ].join("\n"),
  );
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    printHelp();
    return;
  }

  let text = args.join(" ").trim();
  if (!text) text = (await readStdin()).trim();

  if (!text) {
    process.stderr.write("triage: no input (pass an argument or pipe text on stdin)\n");
    process.exit(2);
  }

  const result = classify(text);
  process.stdout.write(JSON.stringify(result) + "\n");
}

main().catch((err) => {
  process.stderr.write(`triage: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
