import { useContext } from "react";
import Link from "next/link";
import Icon from "@/components/icon";
import I18N from "@/i18n";
import { PRIVATE_ROUTES } from "@/config/routes";
import { MyPaymentsContext } from "@/context/myPayments";
import { hasPendingPaymentAction } from "@/app/mathtrade/results/myPayments/paymentOutcome";

const PendingPayment = () => {
  const { payments } = useContext(MyPaymentsContext);

  return hasPendingPaymentAction(payments) ? (
    <section className="bg-card border border-line p-5 rounded-card shadow-card mb-6 text-center">
      <p className="text-xl font-semibold mb-1">
        <I18N id="home.payments.pending.title" />
      </p>
      <p className="mb-5">
        <I18N id="home.payments.pending.text" />
      </p>
      <Link
        href={PRIVATE_ROUTES.MY_PAYMENTS.path}
        className="underline text-sky-600 hover:text-sky-800 px-6 py-2 font-bold flex items-center justify-center gap-1 border border-sky-600 rounded-lg shadow-md w-fit mx-auto"
      >
        <Icon type="money" />
        <I18N id="home.payments.pending.cta" />
      </Link>
    </section>
  ) : null;
};

export default PendingPayment;
