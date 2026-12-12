"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/routing";
import { pilot, type Dashboard } from "@/services/talent-pilot";

export default function Discovery({ dashboard, revision, publishable }: {
  dashboard: Dashboard; revision?: number; publishable: boolean;
}) {
  const t = useTranslations("pilot");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const publication = dashboard.publication[0];

  async function submit(request: () => Promise<unknown>) {
    setBusy(true);
    try {
      await request();
      window.location.reload();
    } catch {
      setBusy(false);
      setFailed(true);
    }
  }

  return <fieldset disabled={busy} className="space-y-5 border-t pt-5">
    <div className="flex flex-wrap items-center gap-3">
      <h2 className="text-xl font-semibold">{t("published")}</h2>
      <Link className="ms-auto text-primary underline" href="/app/employer">{t("employer")}</Link>
    </div>
    {publication ? <div className="flex flex-wrap items-center gap-3">
      <strong>{t(publication.state)}</strong>
      <Button variant="outline" onClick={() => window.location.reload()}>{t("refresh")}</Button>
      <Button variant="destructive" onClick={() => {
        if (window.confirm(t("withdrawWarning"))) submit(() => pilot.remove("me/publication"));
      }}>{t("withdraw")}</Button>
    </div> : publishable && <>
      <label className="flex max-w-prose items-start gap-3">
        <input type="checkbox" className="mt-1 size-5 shrink-0" checked={consent}
          onChange={e => setConsent(e.target.checked)} />{t("consent")}
      </label>
      <Button disabled={!consent} onClick={() => submit(() => pilot.send("me/profile/publish",
        { revision, notice: "discovery-v1" }))}>{t("publish")}</Button>
    </>}
    {dashboard.invitations.length > 0 && <h2 className="text-xl font-semibold">{t("inbox")}</h2>}
    {dashboard.invitations.map(invite => {
      const respond = (action: string) => submit(() => pilot.send("me/respond", { ref: invite.ref, action }));
      return <article key={invite.ref} className="space-y-2 border-s-4 border-primary ps-4 break-words">
        <h3 className="font-semibold">{invite.title} · {invite.name}</h3>
        <p>{invite.website}</p><p>{invite.description}</p><p>{invite.skills}</p>
        <div className="flex flex-wrap items-center gap-2">
          {t(invite.response)}
          {invite.response === "PENDING" && <>
            <Button onClick={() => respond("ACCEPTED")}>{t("accept")}</Button>
            <Button variant="outline" onClick={() => respond("DECLINED")}>{t("decline")}</Button>
          </>}
          {invite.response === "ACCEPTED" &&
            <Button variant="outline" onClick={() => respond("REVOKED")}>{t("revoke")}</Button>}
        </div>
      </article>;
    })}
    {revision && <Button variant="link" className="block px-0 text-destructive" onClick={() => {
      if (window.confirm(t("eraseWarning"))) submit(() => pilot.remove("me/profile"));
    }}>{t("erase")}</Button>}
    {failed && <p role="alert">{t("error")}</p>}
  </fieldset>;
}
