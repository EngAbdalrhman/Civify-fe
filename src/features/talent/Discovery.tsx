"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/routing";
import { pilot, type Dashboard, type Recommendation } from "@/services/talent-pilot";
import { Country, Notice } from "./Consent";

export default function Discovery({ dashboard, revision, publishable }: {
  dashboard: Dashboard; revision?: number; publishable: boolean;
}) {
  const t = useTranslations("pilot");
  const [consent, setConsent] = useState(false);
  const [country, setCountry] = useState("");
  const [jobs, setJobs] = useState<Recommendation[]>([]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const publication = dashboard.publication[0];
  const current = publication?.notice === "talent-v2";
  useEffect(() => {
    if (current && publication?.state === "READY") {
      pilot.read<Recommendation[]>("me/recommendations").then(setJobs).catch(() => setFailed(true));
    }
  }, [current, publication?.state]);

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
    <div className="flex gap-4 text-sm underline">
      <Link href="/policy" target="_blank">{t("privacy")}</Link>
      <Link href="/terms" target="_blank">{t("terms")}</Link>
    </div>
    {publication && current && publishable && revision !== undefined && revision !== publication.revision && <div className="space-y-2">
      <p>{t("outdated")}</p>
      <Button onClick={() => submit(() => pilot.put("me/publication",
        { revision, country: publication.country, match: true, notice: "talent-v2" }))}>{t("update")}</Button>
    </div>}
    {publication ? <div className="space-y-4">
      <strong>{current ? [publication.country,t(publication.state),t(publication.shared ? "sharing" : "hidden")].join(" · ") : t("legacy")}</strong>
      {current && (publication.shared ?
        <Button className="block" variant="outline" onClick={() => submit(() => pilot.remove("me/sharing"))}>{t("hide")}</Button> :
        <>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1 size-5 shrink-0" checked={consent}
              onChange={e => setConsent(e.target.checked)}/><Notice id="shareConsent"/>
          </label>
          <Button disabled={!consent} onClick={() => submit(() => pilot.send("me/sharing", {
            publication: publication.id, revision: publication.revision, notice: "talent-v2", share: true
          }))}>{t("show")}</Button>
        </>)}
      <div className="flex flex-wrap gap-3">
      <Button variant="outline" onClick={() => window.location.reload()}>{t("refresh")}</Button>
      <Button variant="destructive" onClick={() => {
        if (window.confirm(t("withdrawWarning"))) submit(() => pilot.remove("me/publication"));
      }}>{t("withdraw")}</Button>
      </div>
    </div> : null}
    {(!publication || !current) && publishable && <>
      <label className="block max-w-md">{t("residence")}
        <Country codes={dashboard.countries} value={country} onChange={code => { setCountry(code); setConsent(false); }}/>
      </label>
      <p className="text-sm text-muted-foreground">{t("countryHint")}</p>
      <label className="flex max-w-prose items-start gap-3">
        <input type="checkbox" className="mt-1 size-5 shrink-0" checked={consent}
          onChange={e => setConsent(e.target.checked)} /><Notice id="consent"/>
      </label>
      <Button disabled={!consent || !country} onClick={() => submit(() => pilot.send("me/profile/publish",
        { revision, country, match: true, notice: "talent-v2" }))}>{t("publish")}</Button>
    </>}
    {jobs.length > 0 && <h2 className="text-xl font-semibold">{t("privateMatching")}</h2>}
    {jobs.map((job, i) => <article key={i} className="border-s-4 border-primary ps-4 break-words">
      <h3 className="font-semibold">{job.title} · {job.name}</h3><p>{job.description}</p><p>{job.skills}</p>
    </article>)}
    {dashboard.invitations.length > 0 && <h2 className="text-xl font-semibold">{t("inbox")}</h2>}
    {dashboard.invitations.map(invite => {
      const respond = (action: string) => submit(() => pilot.send("me/respond", { ref: invite.ref, action }));
      return <article key={invite.ref} className="space-y-2 border-s-4 border-primary ps-4 break-words">
        <h3 className="font-semibold">{invite.title} · {invite.name}</h3>
        <p>{invite.website}</p><p>{invite.description}</p><p>{invite.skills}</p>
        <div className="flex flex-wrap items-center gap-2">
          {t(invite.response)}
          {invite.response === "PENDING" && <>
            <Notice id="emailNotice"/>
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
