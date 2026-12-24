import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const nextConfig = readFileSync(
  new URL("../../next.config.js", import.meta.url),
  "utf8"
);

test("next.config.js does not hardcode Telegram invite links or personal handles", () => {
  assert.doesNotMatch(nextConfig, /t\.me\//);
  assert.doesNotMatch(nextConfig, /telegram\.me\//);
});

test("the Telegram and organization help links come from the environment", () => {
  assert.match(nextConfig, /LINK_HELP_TELEGRAM:\s*process\.env\.LINK_HELP_TELEGRAM/);
  assert.match(
    nextConfig,
    /LINK_HELP_ORGANIZATION:\s*process\.env\.LINK_HELP_ORGANIZATION/
  );
});
