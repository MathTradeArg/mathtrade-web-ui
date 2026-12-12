import { deflateSync } from "node:zlib";
import type {
  GroupedReportComment,
  GroupedReportEntry,
  GroupedReportGroup,
  GroupedReportPerson,
  GroupedReportsPerson,
} from "@/utils/groupedReports";
import type { GroupedReportsLabels } from "./GroupedReportsDoc";

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

const crc32 = (bytes: Buffer) => {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

const chunk = (type: string, data: Buffer) => {
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
};

export const syntheticPhoto = (width: number, height: number, hue: number) => {
  const rows = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    const offset = y * (width * 3 + 1);
    for (let x = 0; x < width; x++) {
      const border = x < 3 || y < 3 || x >= width - 3 || y >= height - 3;
      const stripe = ((x + y) >> 3) % 2 === 0;
      const value = border ? [0, 0, 0] : stripe ? [hue, 120, 200 - hue / 2] : [220, 200 - hue / 2, 90];
      rows[offset + 1 + x * 3] = value[0];
      rows[offset + 2 + x * 3] = value[1];
      rows[offset + 3 + x * 3] = value[2];
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 2;
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  return `data:image/png;base64,${png.toString("base64")}`;
};

export const syntheticLabels: GroupedReportsLabels = {
  title: "Reportes por persona que entrega",
  edition: "Edicion",
  total: "Personas con reportes de entrega",
  deletedPublication: "Publicacion eliminada",
  games: "Juegos",
  owner: "Dueño",
  itemReport: "Reporte de ejemplar",
  deliveryReport: "Reporte de entrega",
  status: "Estado",
  statusOpen: "Abierto",
  statusClosed: "Cerrado",
  created: "Creado",
  closedAt: "Cerrado el",
  reporter: "Reporto",
  reported: "Reportado",
  box: "Caja",
  comment: "Comentario",
  comments: "Comentarios posteriores",
  photo: "Foto",
  originalPublication: "Publicacion original",
  ownerComment: "Comentario del dueño",
  boxCondition: "Caja",
  componentsCondition: "Componentes",
  boxStatus: { MB: "Muy bueno", BU: "Bastante usado", NO: "Sin caja", CP: "Revisar" },
  componentStatus: { MB: "Muy bueno", BU: "Bastante usado", CP: "Revisar" },
  role: { reporter: "reportante", reported: "reportado", owner: "dueño", staff: "staff" },
};

const SENTENCE =
  "El juego viene con la caja rota, componentes muy desgastados y una mini rota. Hasta todo ok, porque el estado de la caja y componentes esta declarado como tal. ";

const paragraphs = (count: number, seed: number) =>
  Array.from({ length: count }, (_, index) => SENTENCE.repeat(1 + ((seed + index) % 3)).trim()).join("\n\n");

const person = (index: number): GroupedReportPerson => ({
  name: `Persona ${String(index).padStart(2, "0")} Apellido`,
  username: `persona${index}`,
});

const staff: GroupedReportPerson = { name: "Admin MT", username: "admin" };

const roles: GroupedReportComment["role"][] = ["reporter", "reported", "staff", "owner"];

const comments = (count: number, seed: number, long: boolean): GroupedReportComment[] =>
  Array.from({ length: count }, (_, index) => ({
    author: roles[(index + seed) % roles.length] === "staff" ? staff : person(1 + ((index + seed) % 5)),
    role: roles[(index + seed) % roles.length],
    comment: long ? paragraphs(1 + ((index + seed) % 4), seed + index) : "Hola, ya me puse en contacto.",
    created: `2026-12-${String(1 + (index % 9)).padStart(2, "0")}T12:00:00Z`,
  }));

export const photoUrls = (prefix: string, count: number) =>
  Array.from({ length: count }, (_, index) => `https://photos.test/${prefix}-${index}.jpg`);

const report = (
  id: number,
  type: GroupedReportEntry["type"],
  options: { photos: number; comments: number; long: boolean; commentParagraphs: number }
): GroupedReportEntry => ({
  id,
  type,
  status: "open",
  created: `2026-12-0${1 + (id % 8)}T10:00:00Z`,
  closed_at: null,
  comment: paragraphs(options.commentParagraphs, id),
  photos: photoUrls(`report-${id}`, options.photos),
  reporter: person(1 + (id % 7)),
  reported: person(2 + (id % 5)),
  source: "web",
  box_number: id % 3 === 0 ? id : null,
  comments: comments(options.comments, id, options.long),
});

const ELEMENT_NAMES = [
  "Descent: Journeys in the Dark (Second Edition) (2016)",
  "Valyndra Lieutenant Pack (2013)",
  "Labyrinth of Ruin (2017)",
];

const group = (
  itemId: number,
  options: { itemPhotos: number; reports: number; photos: number; comments: number; long: boolean; commentParagraphs: number }
): GroupedReportGroup => ({
  item_id: itemId,
  kind: "item",
  status: "open",
  item: {
    title: `Publicacion ${itemId} con un titulo bastante largo para forzar el corte de linea en la cabecera`,
    games: ["Descent: Journeys in the Dark (Second Edition) (2016)", "Valyndra Lieutenant Pack (2013)"],
    owner: person(itemId),
    photos: photoUrls(`item-${itemId}`, options.itemPhotos),
    elements: ELEMENT_NAMES.slice(0, 1 + (itemId % 3)).map((name, elementIndex) => ({
      name,
      thumbnail: null,
      box_status: ["MB", "BU", "NO"][(itemId + elementIndex) % 3],
      component_status: ["MB", "BU", "CP"][(itemId + elementIndex) % 3],
      comment: elementIndex === 0 ? paragraphs(2 + (itemId % 4), itemId) : "",
      photos: photoUrls(`element-${itemId}-${elementIndex}`, options.itemPhotos + (elementIndex === 0 ? 0 : 2)),
    })),
  },
  deleted_title: null,
  delivery_reports: Array.from({ length: options.reports }, (_, index) =>
    report(itemId * 100 + index, "delivery", options)
  ),
  item_reports: [],
});

export const syntheticPeople = (): GroupedReportsPerson[] =>
  Array.from({ length: 14 }, (_, index) => {
    const shape = index % 4;
    const groups = [
      group(index * 10 + 1, {
        itemPhotos: shape === 0 ? 5 : shape === 1 ? 2 : 0,
        reports: 1 + (index % 3),
        photos: 3 + (index % 4),
        comments: 6 + (index % 5),
        long: true,
        commentParagraphs: 1 + (index % 4),
      }),
    ];
    if (index % 2 === 0) {
      groups.push(
        group(index * 10 + 2, {
          itemPhotos: 1,
          reports: 2,
          photos: 6,
          comments: 3,
          long: index % 4 === 0,
          commentParagraphs: 2,
        })
      );
    }
    return { person: person(100 + index), status: "open" as const, groups };
  });

export const syntheticEmbedded = (people: GroupedReportsPerson[]) => {
  const embedded: Record<string, string> = {};
  let counter = 0;
  const sizes: [number, number][] = [
    [300, 400],
    [400, 300],
    [300, 300],
    [225, 400],
    [900, 400],
  ];
  const urls = people.flatMap((entry) =>
    entry.groups.flatMap((entryGroup) => [
      ...(entryGroup.item?.elements.flatMap((element) => element.photos) ?? []),
      ...[...entryGroup.item_reports, ...entryGroup.delivery_reports].flatMap((entryReport) => entryReport.photos),
    ])
  );
  urls.forEach((url) => {
    const [width, height] = sizes[counter % sizes.length];
    embedded[url] = syntheticPhoto(width, height, (counter * 37) % 200);
    counter++;
  });
  return embedded;
};
