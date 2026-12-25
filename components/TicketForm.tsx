import Form from "next/form";
import ScanButton from "./ScanButton";
import SubmitButton from "./SubmitButton";
import { getLocale } from "@/lib/i18n/locale";
import { localizePath } from "@/lib/i18n/paths";
import { t } from "@/lib/i18n/t";

/** Plain GET form: works without JavaScript and lands on the ticket check page with the result. */
const TicketForm = ({ defaultValue = "", label }: { defaultValue?: string; label?: string }) => (
  <Form className="ticket-form" action={localizePath(getLocale(), "/check-ticket")} prefetch={false} role="search">
    <label htmlFor="ticket-number">{label ?? t("Ticket number")}</label>
    <div className="ticket-form-row">
      <input
        id="ticket-number"
        name="n"
        type="text"
        inputMode="text"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={12}
        placeholder="DN 814011"
        defaultValue={defaultValue}
        required
      />
      <SubmitButton className="btn" pendingText={t("Checking…")}>
        {t("Check ticket")}
      </SubmitButton>
    </div>
    <p className="ticket-form-hint">{t("Series and six digits, or just the last four digits.")}</p>
    <ScanButton className="scan-link" label="Scan with camera" />
  </Form>
);

export default TicketForm;
