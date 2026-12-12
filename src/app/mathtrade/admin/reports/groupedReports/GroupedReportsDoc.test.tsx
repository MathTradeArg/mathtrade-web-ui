import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToBuffer } from "@react-pdf/renderer";
import GroupedReportsDoc from "./GroupedReportsDoc.tsx";
import { syntheticEmbedded, syntheticLabels, syntheticPeople } from "./groupedReportsFixture.ts";

const pageCount = (pdf: Buffer) => (pdf.toString("latin1").match(/\/Type \/Page\b/g) ?? []).length;

test("renders long reports with many photos across several pages", async () => {
  const people = syntheticPeople();
  const pdf = await renderToBuffer(
    <GroupedReportsDoc
      people={people}
      edition="MT 2026"
      embedded={syntheticEmbedded(people)}
      labels={syntheticLabels}
    />
  );
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.ok(pageCount(pdf) > 10);
});

test("renders photos as links when none could be embedded", async () => {
  const pdf = await renderToBuffer(
    <GroupedReportsDoc people={syntheticPeople()} edition="MT 2026" embedded={{}} labels={syntheticLabels} />
  );
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
});
