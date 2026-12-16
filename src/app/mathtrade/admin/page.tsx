"use client";
import PageHeader from "@/components/pageHeader";
import SectionCommon from "@/components/sections/common";
import ErrorAlert from "@/components/errorAlert";
import useAdminPanel from "./useAdminPanel";
import EditionRow from "./EditionRow";
import I18N from "@/i18n";
import { PRIVATE_ROUTES } from "@/config/routes";
import { useMemo, useState } from "react";
import Button from "@/components/button";
import ConfirmModal from "@/components/confirmModal";
import EditionForm from "./EditionForm";
import { parseAmount } from "./useAdminPanel";

const ADMIN_LINKS = [
  { path: PRIVATE_ROUTES.ADMIN_USERS.path, label: "adminUsers.link" },
  { path: PRIVATE_ROUTES.ADMIN_RULES_QUESTIONS.path, label: "adminRulesQuestions.link" },
  { path: PRIVATE_ROUTES.ADMIN_SELF_EXCLUDED.path, label: "adminSelfExcluded.link" },
  { path: PRIVATE_ROUTES.ADMIN_SHIPPING.path, label: "adminShipping.link" },
  { path: PRIVATE_ROUTES.ADMIN_REPORTS.path, label: "adminReports.link" },
  { path: PRIVATE_ROUTES.ADMIN_ACCOUNTING.path, label: "adminAccounting.link" },
];

const AdminPanelPage = () => {
  const {
    mathtrades,
    loadingList,
    errorList,
    locationOptions,
    editingId,
    setEditingId,
    submitEdit,
    savingMathtrade,
    errorSave,
    submitRulebook,
    uploadingRulebook,
    errorRulebook,
    creating,
    setCreating,
    submitCreate,
    savingCreate,
    errorCreate,
  } = useAdminPanel();

  const activeName = useMemo(
    () => mathtrades.find((m: any) => m.active)?.name || null,
    [mathtrades]
  );

  // A new edition starts from the latest one's settings (the list is newest
  // first); the name and the dates are left empty.
  const createInitial = useMemo(() => {
    const latest: any = mathtrades[0] || {};
    return {
      location: latest.location?.id ?? null,
      contribution_amount: latest.contribution_amount ?? "",
      rules_quiz_required: !!latest.rules_quiz_required,
      direct_shipping_threshold: latest.direct_shipping_threshold ?? 5,
      venue_name: latest.venue_name || "",
      venue_address: latest.venue_address || "",
      venue_map_url: latest.venue_map_url || "",
    };
  }, [mathtrades]);

  // Creating asks first, and lists what the new edition will still need.
  const [pendingCreate, setPendingCreate] = useState<Record<string, any> | null>(
    null
  );
  const missingIds = useMemo(() => {
    if (!pendingCreate) return [];
    const missing = ["adminPanel.create.missing.rulebook"];
    if (parseAmount(pendingCreate.contribution_amount)) {
      missing.push("adminPanel.create.missing.accounts");
    }
    if (!(pendingCreate.venue_name || "").trim()) {
      missing.push("adminPanel.create.missing.venue");
    }
    return missing;
  }, [pendingCreate]);

  return (
    <>
      <PageHeader title="title.AdminPanel" variant="minimal" />
      <SectionCommon loading={loadingList}>
        <div className="md:px-7 px-3 py-7">
          <div className="mb-4 flex flex-wrap justify-end gap-2">
            {ADMIN_LINKS.map(({ path, label }) => (
              <Button key={path} tag="link" href={path} sm outline>
                <I18N id={label} />
              </Button>
            ))}
          </div>
          <ErrorAlert error={errorList} />
          {creating ? (
            <div className="border-2 border-primary bg-card shadow-card text-ink rounded-card p-4 mb-4">
              <h2 className="text-card-title text-ink mb-3">
                <I18N id="adminPanel.create.title" />
              </h2>
              <EditionForm
                mode="create"
                initial={createInitial}
                onSubmit={(formProps) => setPendingCreate(formProps)}
                onCancel={() => setCreating(false)}
                saving={savingCreate}
                error={errorCreate}
                locationOptions={locationOptions}
              />
            </div>
          ) : (
            <div className="mb-4">
              <Button type="button" sm onClick={() => setCreating(true)}>
                <I18N id="adminPanel.create.button" />
              </Button>
            </div>
          )}
          <ConfirmModal
            isOpen={!!pendingCreate}
            onCancel={() => setPendingCreate(null)}
            onConfirm={() => {
              const formProps = pendingCreate;
              setPendingCreate(null);
              if (formProps) submitCreate(formProps);
            }}
            title="adminPanel.create.confirmTitle"
            titleValues={[pendingCreate?.name || ""]}
            description="adminPanel.create.warning"
            confirmId="adminPanel.create.confirm"
          >
            {missingIds.length ? (
              <ul className="list-disc pl-5 text-left mt-1 text-sm text-gray-700">
                {missingIds.map((id) => (
                  <li key={id}>
                    <I18N id={id} />
                  </li>
                ))}
              </ul>
            ) : null}
          </ConfirmModal>
          {mathtrades.map((mathtrade: any) => (
            <EditionRow
              key={mathtrade.id}
              mathtrade={mathtrade}
              editing={editingId === mathtrade.id}
              onToggleEdit={() =>
                setEditingId(editingId === mathtrade.id ? null : mathtrade.id)
              }
              onSubmitEdit={submitEdit}
              saving={savingMathtrade}
              errorSave={errorSave}
              locationOptions={locationOptions}
              onUploadRulebook={submitRulebook}
              uploadingRulebook={uploadingRulebook}
              errorRulebook={errorRulebook}
              activeName={activeName}
            />
          ))}
        </div>
      </SectionCommon>
    </>
  );
};

export default AdminPanelPage;
