"use client";
import { useCallback, useMemo, useState } from "react";
import useFetch from "@/hooks/useFetch";
import { createCallMarker } from "./callMarker";
import type { ManualMovement, ManualMovementPayload } from "./types";

const useManualMovements = (mathtradeId: number, onChanged?: () => void) => {
  const [editingId, setEditingId] = useState<number | "new" | null>(null);
  const urlParams = useMemo(() => [mathtradeId], [mathtradeId]);
  const [lastCall, setLastCall] = useState<"list" | "save" | "delete">("list");
  const markCall = useMemo(() => createCallMarker<"list" | "save" | "delete">(setLastCall), []);

  const [load, movements, loading, errorList] = useFetch({
    endpoint: "GET_MANUAL_MOVEMENTS",
    urlParams,
    initialState: [],
    autoLoad: true,
    beforeLoad: markCall("list"),
  });

  const afterChange = useCallback(() => {
    setEditingId(null);
    load();
    onChanged?.();
  }, [load, onChanged]);

  const [create, , creating, errorCreate] = useFetch({
    endpoint: "POST_MANUAL_MOVEMENT",
    method: "POST",
    urlParams,
    beforeLoad: markCall("save"),
    afterLoad: afterChange,
  });
  const [update, , updating, errorUpdate] = useFetch({
    endpoint: "PATCH_MANUAL_MOVEMENT",
    method: "PATCH",
    urlParams,
    beforeLoad: markCall("save"),
    afterLoad: afterChange,
  });
  const [destroy, , deleting, errorDelete] = useFetch({
    endpoint: "DELETE_MANUAL_MOVEMENT",
    method: "DELETE",
    urlParams,
    beforeLoad: markCall("delete"),
    afterLoad: afterChange,
  });

  const save = useCallback(
    (payload: ManualMovementPayload) => {
      if (editingId === "new") create({ params: payload });
      else if (editingId !== null) update({ urlParams: [editingId], params: payload });
    },
    [editingId, create, update],
  );

  const remove = useCallback(
    (movement: ManualMovement) => destroy({ urlParams: [movement.id] }),
    [destroy],
  );

  const saveError = errorCreate || errorUpdate;
  const error = lastCall === "list" ? errorList : lastCall === "delete" ? errorDelete : saveError;

  return {
    movements: (movements || []) as ManualMovement[],
    editingId,
    setEditingId,
    save,
    remove,
    busy: loading || creating || updating || deleting,
    error,
  };
};

export default useManualMovements;
