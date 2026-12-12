export type GroupedReportPerson = { name: string; username: string };

export type GroupedReportComment = {
  author: GroupedReportPerson | null;
  role: "reporter" | "reported" | "owner" | "staff";
  comment: string;
  created: string;
};

export type GroupedReportEntry = {
  id: number;
  type: "item" | "delivery";
  status: "open" | "closed";
  created: string;
  closed_at: string | null;
  comment: string;
  photos: string[];
  reporter: GroupedReportPerson | null;
  reported: GroupedReportPerson | null;
  source: string;
  box_number: number | null;
  comments: GroupedReportComment[];
};

export type GroupedReportElement = {
  name: string;
  thumbnail: string | null;
  box_status: string;
  component_status: string;
  comment: string;
  photos: string[];
};

export type GroupedReportItem = {
  title: string;
  games: string[];
  owner: GroupedReportPerson | null;
  photos: string[];
  elements: GroupedReportElement[];
};

export type GroupedReportGroup = {
  item_id: number | null;
  kind: "item" | "orphan";
  status: "open" | "closed";
  item: GroupedReportItem | null;
  deleted_title: string | null;
  delivery_reports: GroupedReportEntry[];
  item_reports: GroupedReportEntry[];
};

export type GroupedReportsPerson = {
  person: GroupedReportPerson;
  status: "open" | "closed";
  groups: GroupedReportGroup[];
};

export const personTitle = (person: GroupedReportPerson) =>
  person.username ? `${person.name} (@${person.username})` : person.name;

export const sortPeople = (people: GroupedReportsPerson[]): GroupedReportsPerson[] =>
  people
    .map((entry) => ({
      ...entry,
      groups: [
        ...entry.groups.filter((group) => group.kind !== "orphan" && group.status === "open"),
        ...entry.groups.filter((group) => group.kind === "orphan" && group.status === "open"),
        ...entry.groups.filter((group) => group.kind !== "orphan" && group.status !== "open"),
        ...entry.groups.filter((group) => group.kind === "orphan" && group.status !== "open"),
      ],
    }))
    .sort(
      (a, b) =>
        Number(b.status === "open") - Number(a.status === "open") ||
        a.person.name.localeCompare(b.person.name, "es", { sensitivity: "base" })
    );

export const photoSource = (url: string, loaded: boolean) => ({
  type: loaded ? ("image" as const) : ("link" as const),
  url,
});

export const isEmbeddableImage = (mime: string) => mime === "image/jpeg" || mime === "image/png";

const CLOUDINARY_UPLOAD = "/image/upload/";

export const optimizedPhotoUrl = (url: string) =>
  url.includes("res.cloudinary.com") && url.includes(CLOUDINARY_UPLOAD)
    ? url.replace(CLOUDINARY_UPLOAD, `${CLOUDINARY_UPLOAD}w_900,q_70,f_jpg/`)
    : url;

export const groupTitle = (group: GroupedReportGroup) =>
  group.item
    ? { deleted: false, text: group.item.title }
    : group.deleted_title
      ? { deleted: true, text: group.deleted_title }
      : { deleted: false, text: "" };

export const groupFileName = (now: Date) => {
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(now);
  return `reportes-por-publicacion_${day}.pdf`;
};

export const PHOTOS_PER_ROW = 5;

export const chunkPhotos = (urls: string[], perRow = PHOTOS_PER_ROW) =>
  Array.from({ length: Math.ceil(urls.length / perRow) }, (_, row) =>
    urls.slice(row * perRow, (row + 1) * perRow)
  );

export const collectPhotoUrls = (people: GroupedReportsPerson[]) => {
  const urls = new Set<string>();
  people.forEach((entry) =>
    entry.groups.forEach((group) => {
      group.item?.elements.forEach((element) => element.photos.forEach((url) => urls.add(url)));
      [...group.item_reports, ...group.delivery_reports].forEach((report) =>
        report.photos.forEach((url) => urls.add(url))
      );
    })
  );
  return Array.from(urls);
};

export const commentParagraphs = (comment: string) =>
  comment
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
