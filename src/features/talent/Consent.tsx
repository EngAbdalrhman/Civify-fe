import { useLocale, useTranslations } from "next-intl";
import arabic from "@/messages/ar/pilot.json";

export function Notice({ id }: { id: "consent" | "shareConsent" | "emailNotice" | "previewNotice" | "uploadNote" }) {
  const t = useTranslations("pilot");
  const locale = useLocale();
  return <span className="block max-w-prose space-y-1">
    <span lang="ar" dir="rtl" className="block text-start">{arabic[id]}</span>
    {locale !== "ar" && <span className="block">{t(id)}</span>}
  </span>;
}

export function Country({ codes, value, onChange }: {
  codes: string[]; value?: string; onChange?: (code: string) => void;
}) {
  const t = useTranslations("pilot");
  const locale = useLocale();
  const names = new Intl.DisplayNames(locale, { type: "region" });
  const choices = codes.map(code => [code, names.of(code) || code])
    .sort((a, b) => a[1].localeCompare(b[1], locale));
  return <select required className="mt-1 block w-full rounded-md border bg-background p-2"
    name="country" value={value} onChange={e => onChange?.(e.target.value)}>
    <option value="">{t("choose")}</option>
    {choices.map(([code, name]) => <option key={code} value={code}>{name} ({code})</option>)}
  </select>;
}
