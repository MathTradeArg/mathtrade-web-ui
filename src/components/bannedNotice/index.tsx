"use client";
import Icon from "@/components/icon";
import Button from "@/components/button";
import I18N from "@/i18n";
import { banNoticeLines, type BanPayload } from "@/utils/banNotice";

const BannedNotice = ({ ban, onBack }: { ban: BanPayload; onBack: () => void }) => {
  const lines = banNoticeLines(ban);

  return (
    <div className="text-center" role="alert">
      <Icon type="lock" className="text-4xl text-ink-muted mb-3" />
      <h1 className="text-page-title text-ink mb-2">
        <I18N id="banNotice.title" />
      </h1>
      {ban.reason ? (
        <div className="mb-3">
          <p className="text-xs text-ink-muted uppercase mb-1">
            <I18N id="banNotice.reasonLabel" />
          </p>
          <p className="text-ink break-words whitespace-pre-line">{ban.reason}</p>
        </div>
      ) : null}
      <div className="text-ink font-semibold mb-5 text-balance">
        {lines.map((line) => (
          <p key={line.id}>
            <I18N id={line.id} values={line.values} />
          </p>
        ))}
      </div>
      <Button type="button" outline sm color="secondary" onClick={onBack}>
        <I18N id="banNotice.back" />
      </Button>
    </div>
  );
};

export default BannedNotice;
