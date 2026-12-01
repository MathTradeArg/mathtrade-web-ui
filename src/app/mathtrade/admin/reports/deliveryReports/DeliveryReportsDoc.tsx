import { Document, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { formatReportDate } from "@/utils/reportDate";
import { deliveryReportCode, personName, type DeliveryReportRow } from "@/utils/deliveryReports";

export type DeliveryReportsLabels = {
  title: string;
  edition: string;
  code: string;
  reporter: string;
  reported: string;
  status: string;
  statusOpen: string;
  statusClosed: string;
  created: string;
  closed: string;
  comment: string;
  image: string;
  comments: string;
  total: string;
};

const styles = StyleSheet.create({
  page: { padding: 32, fontFamily: "Helvetica", fontSize: 10 },
  title: { fontSize: 16, fontFamily: "Helvetica-Bold", marginBottom: 4 },
  block: { borderTopWidth: 1, borderColor: "#999999", paddingTop: 8, marginTop: 10 },
  heading: { fontFamily: "Helvetica-Bold", fontSize: 11, marginBottom: 2 },
  subheading: { fontFamily: "Helvetica-Bold", marginTop: 4, marginBottom: 2 },
  line: { marginBottom: 2 },
  link: { color: "#1d4ed8", marginBottom: 2 },
});

const person = (value: DeliveryReportRow["reporter"]) =>
  value.username ? `${personName(value)} (@${value.username})` : personName(value);

const DeliveryReportsDoc = ({
  rows,
  edition,
  labels,
}: {
  rows: DeliveryReportRow[];
  edition: string;
  labels: DeliveryReportsLabels;
}) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <Text style={styles.title}>{labels.title}</Text>
      <Text style={styles.line}>
        {labels.edition}: {edition} · {labels.total}: {rows.length}
      </Text>
      {rows.map((row) => (
        <View key={row.id} style={styles.block}>
          <View wrap={false}>
            <Text style={styles.heading}>
              #{row.id} · {row.item_title}
            </Text>
            <Text style={styles.line}>
              {labels.code}: {deliveryReportCode(row)}
            </Text>
            <Text style={styles.line}>
              {labels.reporter}: {person(row.reporter)}
            </Text>
            <Text style={styles.line}>
              {labels.reported}: {person(row.reported)}
            </Text>
            <Text style={styles.line}>
              {labels.status}: {row.status === "open" ? labels.statusOpen : labels.statusClosed} ·{" "}
              {labels.created}: {formatReportDate(row.created)}
              {row.closed_at ? ` · ${labels.closed}: ${formatReportDate(row.closed_at)}` : ""}
            </Text>
          </View>
          <Text style={styles.line}>
            {labels.comment}: {row.comment}
          </Text>
          {row.images.map((url, index) => (
            <Link key={url} src={url} style={styles.link}>
              {labels.image} {index + 1}
            </Link>
          ))}
          {row.comments.length ? <Text style={styles.subheading}>{labels.comments}</Text> : null}
          {row.comments.map((entry) => (
            <Text key={entry.id} style={styles.line}>
              {personName(entry.user)} · {formatReportDate(entry.created)}: {entry.comment}
            </Text>
          ))}
        </View>
      ))}
    </Page>
  </Document>
);

export default DeliveryReportsDoc;
