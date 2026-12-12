"use client";
import Icon from "@/components/icon";
import Button from "@/components/button";
import I18N from "@/i18n";
import { banNoticeUntil, type BanPayload } from "@/utils/banNotice";

const BannedNotice = ({ ban, onBack }: { ban: BanPayload; onBack: () => void }) => {
  const until = banNoticeUntil(ban);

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
      <p className="text-ink font-semibold mb-5 text-balance">
        <I18N id={until.id} values={until.values} />
      </p>
      <Button type="button" outline sm color="secondary" onClick={onBack}>
        <I18N id="banNotice.back" />
      </Button>
    </div>
  );
};

export default BannedNotice;
