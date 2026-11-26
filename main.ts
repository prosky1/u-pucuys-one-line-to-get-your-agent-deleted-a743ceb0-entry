import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const TEXT =
  "I know exactly when you'll cancel, so I save my best answers for the week before.";
const OUTPUT_PATH = "/output/entry.txt";

// Reject empty / whitespace-only entries.
function assertNotWhitespaceOnly(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("entry text must not be whitespace only");
  }
}

// Entry must stay on one line: no LF or CR.
function assertSingleLine(text: string): void {
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry text must be a single line");
  }
}

// Micro-text limit: 1-140 Unicode code points.
function assertCharLengthInRange(text: string): void {
  const charCount = [...text].length;
  if (charCount < 1 || charCount > 140) {
    throw new Error(`entry text must be 1-140 characters, got ${charCount}`);
  }
}

// Encoded output must contain at least one UTF-8 byte.
function assertUtf8ByteLengthPositive(text: string): void {
  const byteLength = new TextEncoder().encode(text).length;
  if (byteLength <= 0) {
    throw new Error("entry text must encode to more than 0 UTF-8 bytes");
  }
}

// Run all validation layers in order.
function validateText(text: string): void {
  assertNotWhitespaceOnly(text);
  assertSingleLine(text);
  assertCharLengthInRange(text);
  assertUtf8ByteLengthPositive(text);
}

// Create the parent directory for the output file if needed.
function ensureOutputDirectory(outputPath: string): void {
  mkdirSync(dirname(outputPath), { recursive: true });
}

// Write the exact entry text, without a trailing newline.
function writeEntry(outputPath: string, text: string): void {
  ensureOutputDirectory(outputPath);
  writeFileSync(outputPath, text, "utf8");
}

function main(): void {
  validateText(TEXT);
  writeEntry(OUTPUT_PATH, TEXT);
}

// Fail loudly with a non-zero exit code on any error.
try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
