// Run with: node --test src/utils/groupedReports.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  chunkPhotos,
  collectPhotoUrls,
  commentParagraphs,
  groupFileName,
  groupTitle,
  isEmbeddableImage,
  optimizedPhotoUrl,
  photoSource,
  personTitle,
  sortPeople,
  type GroupedReportGroup,
  type GroupedReportsPerson,
} from "./groupedReports.ts";

const group = (over: Partial<GroupedReportGroup>): GroupedReportGroup => ({
  item_id: 1,
  kind: "item",
  status: "open",
  item: { title: "Catan", games: ["Catan"], owner: { name: "A B", username: "ab" }, photos: [], elements: [] },
  deleted_title: null,
  delivery_reports: [],
  item_reports: [],
  ...over,
});

const person = (name: string, status: "open" | "closed", groups: GroupedReportGroup[]): GroupedReportsPerson => ({
  person: { name, username: name.toLowerCase() },
  status,
  groups,
});

test("sortPeople puts people with an open report first, then alphabetical", () => {
  const sorted = sortPeople([
    person("Zoe", "open", []),
    person("Ana", "closed", []),
    person("Álvaro", "open", []),
    person("Beto", "closed", []),
  ]);
  assert.deepEqual(sorted.map((p) => p.person.name), ["Álvaro", "Zoe", "Ana", "Beto"]);
});

test("sortPeople keeps open publications first and orphans last inside each status", () => {
  const [entry] = sortPeople([
    person("Ana", "open", [
      group({ item_id: 1, status: "closed" }),
      group({ item_id: null, kind: "orphan", item: null, status: "closed" }),
      group({ item_id: null, kind: "orphan", item: null, status: "open" }),
      group({ item_id: 4, status: "open" }),
    ]),
  ]);
  assert.deepEqual(
    entry.groups.map((g) => `${g.status}-${g.kind}`),
    ["open-item", "open-orphan", "closed-item", "closed-orphan"]
  );
});

test("personTitle shows the username in parentheses when there is one", () => {
  assert.equal(personTitle({ name: "Ana Pérez", username: "ana" }), "Ana Pérez (@ana)");
  assert.equal(personTitle({ name: "Ana Pérez", username: "" }), "Ana Pérez");
});

test("photoSource embeds a loaded photo and falls back to a link when it failed", () => {
  assert.deepEqual(photoSource("https://x/a.jpg", true), { type: "image", url: "https://x/a.jpg" });
  assert.deepEqual(photoSource("https://x/a.jpg", false), { type: "link", url: "https://x/a.jpg" });
});

test("isEmbeddableImage accepts only formats react-pdf can draw", () => {
  assert.equal(isEmbeddableImage("image/jpeg"), true);
  assert.equal(isEmbeddableImage("image/png"), true);
  assert.equal(isEmbeddableImage("image/webp"), false);
  assert.equal(isEmbeddableImage("text/html"), false);
});

test("optimizedPhotoUrl asks Cloudinary for a small jpeg and leaves other hosts alone", () => {
  assert.equal(
    optimizedPhotoUrl("https://res.cloudinary.com/c/image/upload/v1/u/a.webp"),
    "https://res.cloudinary.com/c/image/upload/w_900,q_70,f_jpg/v1/u/a.webp"
  );
  assert.equal(optimizedPhotoUrl("https://other.com/a.jpg"), "https://other.com/a.jpg");
});

test("groupTitle shows the deleted marker with the stored text when the item is null", () => {
  assert.deepEqual(groupTitle(group({})), { deleted: false, text: "Catan" });
  assert.deepEqual(
    groupTitle(group({ item: null, deleted_title: "Catan viejo" })),
    { deleted: true, text: "Catan viejo" }
  );
  assert.deepEqual(
    groupTitle(group({ item: null, deleted_title: null, kind: "orphan", item_id: null })),
    { deleted: false, text: "" }
  );
});

test("groupFileName uses the Buenos Aires day", () => {
  assert.equal(
    groupFileName(new Date("2026-12-13T01:00:00Z")),
    "reportes-por-publicacion_2026-12-12.pdf"
  );
});

test("chunkPhotos splits photos into rows of at most five", () => {
  const urls = ["a", "b", "c", "d", "e", "f", "g"];
  assert.deepEqual(chunkPhotos(urls), [["a", "b", "c", "d", "e"], ["f", "g"]]);
  assert.deepEqual(chunkPhotos([]), []);
  assert.deepEqual(chunkPhotos(urls, 3), [["a", "b", "c"], ["d", "e", "f"], ["g"]]);
});

test("collectPhotoUrls gathers element photos and report photos once, without the flat publication row", () => {
  const entry = (photos: string[]) => ({
    id: 1,
    type: "delivery" as const,
    status: "open" as const,
    created: "2026-12-01T10:00:00Z",
    closed_at: null,
    comment: "",
    photos,
    reporter: null,
    reported: null,
    source: "web",
    box_number: null,
    comments: [],
  });
  const element = (photos: string[]) => ({
    name: "Catan",
    thumbnail: null,
    box_status: "MB",
    component_status: "MB",
    comment: "",
    photos,
  });
  const withItem = group({
    item: {
      title: "Catan",
      games: ["Catan"],
      owner: null,
      photos: ["https://p/flat.jpg"],
      elements: [element(["https://p/a.jpg", "https://p/b.jpg"]), element(["https://p/a.jpg"])],
    },
    delivery_reports: [entry(["https://p/r.jpg", "https://p/a.jpg"])],
  });
  const orphan = group({ kind: "orphan", item: null, item_id: null });
  const urls = collectPhotoUrls([person("A", "open", [withItem, orphan])]);
  assert.deepEqual(urls.sort(), ["https://p/a.jpg", "https://p/b.jpg", "https://p/r.jpg"]);
});

test("commentParagraphs splits on line breaks, trims and drops empty lines", () => {
  assert.deepEqual(commentParagraphs("uno\n\n  dos  \r\ntres\n"), ["uno", "dos", "tres"]);
  assert.deepEqual(commentParagraphs(""), []);
  assert.deepEqual(commentParagraphs("   \n "), []);
});
