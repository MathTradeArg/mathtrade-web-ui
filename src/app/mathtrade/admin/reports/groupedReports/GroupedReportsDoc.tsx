import type { ReactNode } from "react";
import { Document, Image as PdfImage, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { formatReportDate } from "@/utils/reportDate";
import {
  chunkPhotos,
  commentParagraphs,
  groupTitle,
  PHOTOS_PER_ROW,
  personTitle,
  photoSource,
  sortPeople,
  type GroupedReportComment,
  type GroupedReportElement,
  type GroupedReportEntry,
  type GroupedReportGroup,
  type GroupedReportPerson,
  type GroupedReportsPerson,
} from "@/utils/groupedReports";

export type GroupedReportsLabels = {
  title: string;
  edition: string;
  total: string;
  deletedPublication: string;
  games: string;
  owner: string;
  itemReport: string;
  deliveryReport: string;
  status: string;
  statusOpen: string;
  statusClosed: string;
  created: string;
  closedAt: string;
  reporter: string;
  reported: string;
  box: string;
  comment: string;
  comments: string;
  photo: string;
  originalPublication: string;
  ownerComment: string;
  boxCondition: string;
  componentsCondition: string;
  boxStatus: Record<string, string>;
  componentStatus: Record<string, string>;
  role: Record<GroupedReportComment["role"], string>;
};

const styles = StyleSheet.create({
  page: { padding: 32, fontFamily: "Helvetica", fontSize: 10 },
  title: { fontSize: 16, fontFamily: "Helvetica-Bold", marginBottom: 4 },
  personHeading: { fontSize: 14, fontFamily: "Helvetica-Bold", marginTop: 16, marginBottom: 2, borderBottomWidth: 2, borderColor: "#111111" },
  group: { borderTopWidth: 1, borderColor: "#666666", paddingTop: 8, marginTop: 12 },
  groupHeading: { fontFamily: "Helvetica-Bold", fontSize: 12, marginBottom: 2 },
  deleted: { fontFamily: "Helvetica-Bold", color: "#b91c1c" },
  report: { borderLeftWidth: 2, borderColor: "#cccccc", paddingLeft: 8, marginTop: 8 },
  reportHeading: { fontFamily: "Helvetica-Bold", marginBottom: 2 },
  originalTitle: { fontFamily: "Helvetica-Bold", fontSize: 11, marginTop: 6, marginBottom: 2 },
  element: { borderLeftWidth: 2, borderColor: "#999999", paddingLeft: 8, marginTop: 4 },
  elementName: { fontFamily: "Helvetica-Bold", marginBottom: 2 },
  subheading: { fontFamily: "Helvetica-Bold", marginTop: 4, marginBottom: 2 },
  line: { marginBottom: 2 },
  link: { color: "#1d4ed8", marginBottom: 2 },
  photos: { marginTop: 4, marginBottom: 4 },
  photoRow: { flexDirection: "row", height: 116 },
  photo: { width: 110, height: 110, objectFit: "cover", marginRight: 6 },
});

const person = (value: GroupedReportPerson | null) => (value ? personTitle(value) : "");

const Photos = ({
  urls,
  embedded,
  label,
}: {
  urls: string[];
  embedded: Record<string, string>;
  label: string;
}) => {
  const images = urls.filter((url) => photoSource(url, Boolean(embedded[url])).type === "image");
  const links = urls.filter((url) => photoSource(url, Boolean(embedded[url])).type === "link");
  return (
    <View style={styles.photos}>
      {chunkPhotos(images).map((row, rowIndex) => (
        <View key={rowIndex} style={styles.photoRow} wrap={false}>
          {row.map((url, index) => (
            <PdfImage key={`${url}-${index}`} src={embedded[url]} style={styles.photo} />
          ))}
        </View>
      ))}
      {links.map((url, index) => (
        <Link key={`${url}-${index}`} src={url} style={styles.link}>
          {label} {urls.indexOf(url) + 1}: {url}
        </Link>
      ))}
    </View>
  );
};

const MAX_PHOTOS_KEPT_WITH_HEAD = 2 * PHOTOS_PER_ROW;

const keepsPhotosWithHead = (element: GroupedReportElement) =>
  !commentParagraphs(element.comment).length && element.photos.length <= MAX_PHOTOS_KEPT_WITH_HEAD;

const ElementHead = ({
  element,
  first,
  embedded,
  labels,
}: {
  element: GroupedReportElement;
  first: boolean;
  embedded: Record<string, string>;
  labels: GroupedReportsLabels;
}) => {
  const [firstParagraph] = commentParagraphs(element.comment);
  return (
    <>
      {first ? <Text style={styles.originalTitle}>{labels.originalPublication}</Text> : null}
      <View style={styles.element}>
        <Text style={styles.elementName}>{element.name}</Text>
        <Text style={styles.line}>
          {labels.boxCondition}: {labels.boxStatus[element.box_status] ?? element.box_status} ·{" "}
          {labels.componentsCondition}:{" "}
          {labels.componentStatus[element.component_status] ?? element.component_status}
        </Text>
        {firstParagraph ? (
          <Text style={styles.line}>
            {labels.ownerComment}: {firstParagraph}
          </Text>
        ) : null}
        {keepsPhotosWithHead(element) ? (
          <Photos urls={element.photos} embedded={embedded} label={labels.photo} />
        ) : null}
      </View>
    </>
  );
};

const ElementRest = ({
  element,
  embedded,
  labels,
}: {
  element: GroupedReportElement;
  embedded: Record<string, string>;
  labels: GroupedReportsLabels;
}) => (
  <View style={styles.element}>
    {commentParagraphs(element.comment)
      .slice(1)
      .map((paragraph, index) => (
        <Text key={index} style={styles.line}>
          {paragraph}
        </Text>
      ))}
    {keepsPhotosWithHead(element) ? null : (
      <Photos urls={element.photos} embedded={embedded} label={labels.photo} />
    )}
  </View>
);

const OriginalElement = ({
  element,
  embedded,
  labels,
}: {
  element: GroupedReportElement;
  embedded: Record<string, string>;
  labels: GroupedReportsLabels;
}) => (
  <>
    <View wrap={false}>
      <ElementHead element={element} first={false} embedded={embedded} labels={labels} />
    </View>
    <ElementRest element={element} embedded={embedded} labels={labels} />
  </>
);

const Report = ({
  report,
  embedded,
  labels,
}: {
  report: GroupedReportEntry;
  embedded: Record<string, string>;
  labels: GroupedReportsLabels;
}) => (
  <View style={styles.report}>
    <View wrap={false}>
      <Text style={styles.reportHeading}>
        {report.type === "delivery" ? labels.deliveryReport : labels.itemReport} #{report.id}
      </Text>
      <Text style={styles.line}>
        {labels.status}: {report.status === "open" ? labels.statusOpen : labels.statusClosed} ·{" "}
        {labels.created}: {formatReportDate(report.created)}
        {report.closed_at ? ` · ${labels.closedAt}: ${formatReportDate(report.closed_at)}` : ""}
      </Text>
      <Text style={styles.line}>
        {labels.reporter}: {person(report.reporter)}
        {report.reported ? ` · ${labels.reported}: ${person(report.reported)}` : ""}
        {report.box_number !== null ? ` · ${labels.box}: ${report.box_number}` : ""}
      </Text>
    </View>
    <Text style={styles.line}>
      {labels.comment}: {report.comment}
    </Text>
    <Photos urls={report.photos} embedded={embedded} label={labels.photo} />
    {report.comments.length ? <Text style={styles.subheading}>{labels.comments}</Text> : null}
    {report.comments.map((entry, index) => (
      <Text key={index} style={styles.line}>
        {person(entry.author)} ({labels.role[entry.role]}) · {formatReportDate(entry.created)}:{" "}
        {entry.comment}
      </Text>
    ))}
  </View>
);

const Group = ({
  group,
  embedded,
  labels,
  heading,
}: {
  heading?: ReactNode;
  group: GroupedReportGroup;
  embedded: Record<string, string>;
  labels: GroupedReportsLabels;
}) => {
  const title = groupTitle(group);
  const reports = [...group.item_reports, ...group.delivery_reports].sort((a, b) =>
    a.created < b.created ? 1 : -1
  );
  return (
    <>
      <View style={styles.group} wrap={false} minPresenceAhead={170}>
        {heading}
        {title.deleted || group.kind === "orphan" ? (
          <Text style={styles.deleted}>{labels.deletedPublication}</Text>
        ) : null}
        {title.text ? <Text style={styles.groupHeading}>{title.text}</Text> : null}
        <Text style={styles.line}>
          {labels.status}: {group.status === "open" ? labels.statusOpen : labels.statusClosed}
        </Text>
        {group.item?.games.length ? (
          <Text style={styles.line}>
            {labels.games}: {group.item.games.join(" + ")}
          </Text>
        ) : null}
        {group.item?.owner ? (
          <Text style={styles.line}>
            {labels.owner}: {person(group.item.owner)}
          </Text>
        ) : null}
        {group.item?.elements[0] ? (
          <ElementHead element={group.item.elements[0]} first embedded={embedded} labels={labels} />
        ) : null}
      </View>
      {group.item?.elements[0] ? (
        <ElementRest element={group.item.elements[0]} embedded={embedded} labels={labels} />
      ) : null}
      {group.item?.elements.slice(1).map((element, index) => (
        <OriginalElement key={index} element={element} embedded={embedded} labels={labels} />
      ))}
      {reports.map((report) => (
        <Report key={`${report.type}-${report.id}`} report={report} embedded={embedded} labels={labels} />
      ))}
    </>
  );
};

const PersonSection = ({
  entry,
  embedded,
  labels,
}: {
  entry: GroupedReportsPerson;
  embedded: Record<string, string>;
  labels: GroupedReportsLabels;
}) => (
  <>
    {entry.groups.map((group, index) => (
      <Group
        key={`${group.item_id ?? "x"}-${index}`}
        group={group}
        embedded={embedded}
        labels={labels}
        heading={
          index === 0 ? (
            <Text style={styles.personHeading}>{personTitle(entry.person)}</Text>
          ) : undefined
        }
      />
    ))}
  </>
);

const GroupedReportsDoc = ({
  people,
  edition,
  embedded,
  labels,
}: {
  people: GroupedReportsPerson[];
  edition: string;
  embedded: Record<string, string>;
  labels: GroupedReportsLabels;
}) => (
  <Document>
    <Page size="A4" style={styles.page} wrap>
      <Text style={styles.title}>{labels.title}</Text>
      <Text style={styles.line}>
        {labels.edition}: {edition} · {labels.total}: {people.length}
      </Text>
      {sortPeople(people).map((entry) => (
        <PersonSection key={entry.person.username} entry={entry} embedded={embedded} labels={labels} />
      ))}
    </Page>
  </Document>
);

export default GroupedReportsDoc;
