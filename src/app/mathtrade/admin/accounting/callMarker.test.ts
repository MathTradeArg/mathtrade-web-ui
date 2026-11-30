import { test } from "node:test";
import assert from "node:assert/strict";
import { createCallMarker } from "./callMarker.ts";

test("returns the same function for the same call, so useFetch autoLoad does not refetch", () => {
  const marker = createCallMarker<"list" | "save">(() => {});
  assert.equal(marker("list"), marker("list"));
  assert.notEqual(marker("list"), marker("save"));
});

test("the returned function records its call", () => {
  const seen: string[] = [];
  const marker = createCallMarker<"list" | "save">((call) => seen.push(call));
  marker("save")();
  marker("list")();
  assert.deepEqual(seen, ["save", "list"]);
});
