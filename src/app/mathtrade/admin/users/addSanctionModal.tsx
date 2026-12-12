"use client";
import { useEffect, useState } from "react";
import Modal from "@/components/modal";
import ErrorAlert from "@/components/errorAlert";
import { LoadingBox } from "@/components/loading";
import I18N, { getI18Ntext } from "@/i18n";
import useFetch from "@/hooks/useFetch";
import SanctionedUserModal from "@/components/adminUserModal/sanctionedUserModal";
import { USER_SEARCH_MIN_LENGTH, type SearchedUser } from "@/utils/sanctions";

const SEARCH_DEBOUNCE_MS = 350;

const AddSanctionModal = ({
  onChanged = () => {},
  onClose = () => {},
}: {
  onChanged?: () => void;
  onClose?: () => void;
}) => {
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<SearchedUser | null>(null);
  const [search, results, loading, error] = useFetch({ endpoint: "ADMIN_SEARCH_USERS" });
  const trimmed = text.trim();
  const ready = trimmed.length >= USER_SEARCH_MIN_LENGTH;

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => search({ params: { q: trimmed } }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [ready, trimmed, search]);

  if (picked) {
    return (
      <SanctionedUserModal
        user={{
          user_id: picked.id,
          first_name: picked.first_name,
          last_name: picked.last_name,
          username: picked.username,
          bgg_user: picked.bgg_user,
        }}
        startAdding
        onChanged={onChanged}
        onClose={onClose}
      />
    );
  }

  const rows = ready && Array.isArray(results) ? (results as SearchedUser[]) : [];

  return (
    <Modal isOpen size="md" onClose={onClose}>
      <h3 className="text-xl font-bold leading-tight mb-3 pr-8">
        <I18N id="adminUsers.sanctions.add.title" />
      </h3>
      <input
        type="search"
        autoFocus
        className="border border-line rounded-md p-2 text-sm w-full"
        placeholder={getI18Ntext("adminUsers.sanctions.add.search")}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <p className="text-xs text-gray-500 mt-1">
        <I18N id="adminUsers.sanctions.add.help" values={[USER_SEARCH_MIN_LENGTH]} />
      </p>
      <div className="relative min-h-[40px] mt-3">
        <LoadingBox loading={ready && loading && !rows.length} min transparent />
        <ErrorAlert error={ready ? error : null} />
        {ready && !loading && !error && !rows.length ? (
          <p className="text-sm text-gray-500">
            <I18N id="adminUsers.sanctions.add.none" />
          </p>
        ) : null}
        <ul>
          {rows.map((user) => (
            <li key={user.id} className="border-b border-gray-100">
              <button
                type="button"
                className="w-full text-left py-2 hover:bg-gray-50 px-1"
                onClick={() => setPicked(user)}
              >
                <div className="font-semibold">
                  {`${user.first_name} ${user.last_name}`.trim() || user.username}
                </div>
                <div className="text-xs text-gray-500">
                  {user.username}
                  {user.bgg_user ? ` · BGG ${user.bgg_user}` : ""}
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  );
};

export default AddSanctionModal;
