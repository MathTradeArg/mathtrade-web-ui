"use client";
import Modal from "@/components/modal";
import AdminUserSanctions from "./sanctions";

type Identity = {
  user_id: number;
  first_name: string;
  last_name: string;
  username: string;
  bgg_user?: string | null;
};

const SanctionedUserModal = ({
  user,
  startAdding = false,
  onChanged = () => {},
  onClose = () => {},
}: {
  user: Identity;
  startAdding?: boolean;
  onChanged?: () => void;
  onClose?: () => void;
}) => {
  const name = `${user.first_name || ""} ${user.last_name || ""}`.trim();
  return (
    <Modal isOpen size="md" onClose={onClose}>
      <div className="pr-8">
        <h3 className="text-xl font-bold leading-tight break-words">{name || user.username}</h3>
        <div className="text-sm text-gray-500 break-all">
          {user.username}
          {user.bgg_user ? ` · BGG ${user.bgg_user}` : ""}
        </div>
      </div>
      <AdminUserSanctions userId={user.user_id} onChanged={onChanged} startAdding={startAdding} />
    </Modal>
  );
};

export default SanctionedUserModal;
