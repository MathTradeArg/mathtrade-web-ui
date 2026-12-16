import es_AR from "./languages/es_AR.json";

const languages: Record<string, Record<string, string>> = { es_AR };

// HARDCODED NOW:
const currentLanguage = "es_AR";

type I18NValue = string | number | null | undefined;

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export const escapeHtml = (value: I18NValue): string =>
  String(value ?? "").replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char]);

const interpolate = (
  template: string,
  values: I18NValue[],
  escape: boolean
): string => {
  if (!values.length) {
    return template;
  }

  const parts = template.split("$$$");
  let result = "";
  parts.forEach((part, i) => {
    result += part;
    if (i === parts.length - 1) {
      return;
    }
    const raw = values[i];
    if (typeof raw === "undefined") {
      result += "$$$";
    } else {
      result += escape ? escapeHtml(raw) : String(raw);
    }
  });
  return result;
};

export const getI18Ntext = (str: string, values: I18NValue[] = []): string => {
  const template = languages[currentLanguage][str];
  if (typeof template === "undefined") {
    console.warn(
      `I18N: "${str}" does not found in ${currentLanguage} language.`
    );
    return str;
  }

  return interpolate(template, values, false);
};

type I18NProps = {
  id?: string;
  values?: I18NValue[];
};

const I18N = ({ id = "", values = [] }: I18NProps) => {
  const template = languages[currentLanguage][id];
  if (typeof template === "undefined") {
    console.warn(
      `I18N: "${id}" does not found in ${currentLanguage} language.`
    );
    return <>{id}</>;
  }

  if (template.indexOf("<") >= 0) {
    return (
      <span
        dangerouslySetInnerHTML={{ __html: interpolate(template, values, true) }}
      />
    );
  }

  return <>{interpolate(template, values, false)}</>;
};

export default I18N;
