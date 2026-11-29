"use client";
import { useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/pageHeader";
import SectionCommon from "@/components/sections/common";
import Dynamic from "@/components/dynamic";
import { PageContext } from "@/context/page";
import { MyPaymentsContext } from "@/context/myPayments";
import { PRIVATE_ROUTES } from "@/config/routes";
import MyPayments from "../results/myPayments";
import { hasPaymentsTab } from "../results/myPayments/paymentOutcome";

export default function MyPaymentsPage() {
  const { setPageType } = useContext(PageContext);
  const { payments, settled, reload } = useContext(MyPaymentsContext);
  const router = useRouter();
  const available = hasPaymentsTab(payments);
  const nothingToShow = settled && !available;

  useEffect(() => {
    setPageType("my-payments");
  }, [setPageType]);

  useEffect(() => {
    if (nothingToShow) {
      router.replace(PRIVATE_ROUTES.HOME.path);
    }
  }, [nothingToShow, router]);

  if (!available) {
    return null;
  }

  return (
    <>
      <PageHeader variant="compact" tone="mint" title="title.MyPayments" />
      <SectionCommon>
        <Dynamic>
          <MyPayments data={payments} onChanged={reload} />
        </Dynamic>
      </SectionCommon>
    </>
  );
}
