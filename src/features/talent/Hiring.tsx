"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { Country } from "./Consent";
import { Button } from "@/components/ui/button";
import { pilot, type Company, type Dashboard, type Match } from "@/services/talent-pilot";

const input = "mt-1 block w-full rounded-md border bg-background p-2 font-normal focus-visible:outline-primary";
const heading = "text-2xl font-semibold";

export function Review() {
  const t = useTranslations("pilot");
  const [companies, setCompanies] = useState<Company[]>([]);
  const [codes, setCodes] = useState<string[]>([]);
  const [busy, setBusy] = useState(true);
  const [failed, setFailed] = useState(false);
  const update = useCallback(async (company?: string, verify?: boolean, country?: string) => {
    setBusy(true);
    setFailed(false);
    try {
      if (company) await pilot.send("admin/decision", { company, verify, country });
      setCompanies(await pilot.read<Company[]>("admin/companies"));
      setCodes((await pilot.read<Dashboard>("dashboard")).countries);
    } catch { setFailed(true); setCompanies([]); }
    finally { setBusy(false); }
  }, []);
  useEffect(() => { void update(); }, [update]);
  return <main className="mx-auto max-w-4xl space-y-5">
    <h1 className={heading}>{t("review")}</h1>
    <Button disabled={busy} variant="outline" onClick={() => update()}>{t("refresh")}</Button>
    {failed && <p role="alert">{t("error")}</p>}
    {!busy && !failed && !companies.length && <p>{t("empty")}</p>}
    {companies.map(c => <article key={c.id} className="flex flex-wrap items-center gap-4 border-t py-4">
      <div className="min-w-0 flex-1 basis-60 break-words">
        <h2 className="font-bold">{c.name}</h2><p>{c.website}</p><p>{c.email}</p>
      </div>
      <strong>{t(c.state)}</strong>
      <p>{t("companyCountry")} · {c.country || "—"}</p>
      {(c.state !== "VERIFIED" || !c.country) && <form className="space-y-2" onSubmit={event => {
        event.preventDefault();
        const country = c.country || String(new FormData(event.currentTarget).get("country"));
        void update(c.id,true,country);
      }}>
        {!c.country && <Country codes={codes}/>}
        <label className="flex items-center gap-2"><input type="checkbox" required/>{t("checkCountry")}</label>
        <Button disabled={busy}>{t("verify")}</Button>
      </form>}
      {c.state !== "SUSPENDED" && <Button disabled={busy} variant="destructive"
        onClick={() => update(c.id,false)}>{t("suspend")}</Button>}
    </article>)}
  </main>;
}

export function Employer() {
  const t = useTranslations("pilot");
  const [data, setData] = useState<Dashboard>();
  const [selected, setSelected] = useState("");
  const [results, setResults] = useState<Match[]>([]);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(true);
  const [failed, setFailed] = useState(false);
  const refresh = useCallback(async (job = "", request?: () => Promise<unknown>) => {
    setBusy(true);
    setFailed(false);
    setResults([]);
    try {
      const created = await request?.();
      const dashboard = await pilot.read<Dashboard>("dashboard");
      setData(dashboard);
      const id = typeof created === "string" ? created : job || dashboard.jobs[0]?.id || "";
      setSelected(id);
      if (dashboard.jobs.some(j => j.id === id && j.state === "READY"))
        setResults(await pilot.read<Match[]>("jobs/" + id + "/matches"));
    } catch { setFailed(true); }
    finally { setBusy(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  const company = data?.companies[0];
  const job = data?.jobs.find(j => j.id === selected);
  const shown = results.filter(item => !saved || item.saved);
  const act = (ref: string, action: string) => refresh(selected, () => pilot.send("contacts", {ref, action}));

  return <main className="mx-auto max-w-5xl space-y-6">
    <Link href="/app/talent" className="text-primary underline">{t("candidate")}</Link>
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className={heading}>{t("employer")}</h1>
      <Button variant="outline" disabled={busy} onClick={() => refresh(selected)}>{t("refresh")}</Button>
    </header>
    {failed && <p role="alert">{t("error")}</p>}
    {company && <p className="break-words font-medium">{company.name} · {company.country} · {t(company.state)}</p>}
    {!!data?.withdrawals.length && <details className="break-words rounded-md border p-3">
      <summary>{t("revocations")}</summary>
      {data.withdrawals.map(w => <p key={w.ref+w.scope}>{w.ref} · {t(w.scope)}</p>)}
    </details>}
    {data && !company && <form onSubmit={e => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(e.currentTarget));
      void refresh("", () => pilot.send("companies", body));
    }}>
      <fieldset disabled={busy} className="max-w-lg space-y-4">
        <label className="block">{t("name")}<input className={input} name="name" required maxLength={120}/></label>
        <label className="block">{t("website")}<input type="url" className={input} name="website" required
          placeholder="https://example.com" maxLength={255}/></label>
        <label className="block">{t("companyCountry")}<Country codes={data.countries}/></label>
        <Button>{t("register")}</Button>
      </fieldset>
    </form>}
    {company?.state === "VERIFIED" && company.country && <div className="grid items-start gap-8 lg:grid-cols-[20rem_1fr]">
      <form className="min-w-0" onSubmit={e => {
        e.preventDefault();
        const form = e.currentTarget;
        const body = Object.fromEntries(new FormData(form));
        setSaved(false);
        void refresh("", async () => {
          const id = await pilot.send<string>("jobs", body);
          form.reset();
          return id;
        });
      }}>
        <fieldset disabled={busy} className="space-y-4">
          <label className="block">{t("job")}<input name="title" required maxLength={120} className={input}/></label>
          <label className="block">{t("description")}<textarea name="description" required maxLength={1500}
            rows={6} className={input}/></label>
          <label className="block">{t("required")}<textarea name="skills" required maxLength={400}
            rows={3} className={input}/></label>
          <Button className="h-auto whitespace-normal">{t("confirm")}</Button>
        </fieldset>
      </form>
      <fieldset className="min-w-0 space-y-4" disabled={busy}>
        <label className="block font-semibold">{t("jobs")}
          <select className={input} value={selected} onChange={e => { setSaved(false); void refresh(e.target.value); }}>
            {data?.jobs.map(j => <option value={j.id} key={j.id}>{j.title} · {t(j.state)}</option>)}
          </select>
        </label>
        {job && <p className="break-words">{job.skills} · {t(job.state)}</p>}
        {job?.state === "READY" && <>
          <h2 className={heading}>{t("matches")}</h2>
          <p className="text-sm text-muted-foreground">{t("help")}</p>
          <label className="flex items-center gap-2"><input type="checkbox" checked={saved}
            onChange={e => setSaved(e.target.checked)}/>{t("saved")}</label>
          {!busy && !failed && !shown.length && <p>{t("empty")}</p>}
          {shown.map(m => <article key={m.ref} className="space-y-3 break-words border-t py-5">
            <h3 className="text-xl font-semibold">{m.title}</h3>
            <p className="text-xs text-muted-foreground">{m.ref}</p>
            <p className="whitespace-pre-line">{m.roles}</p>
            <p>{m.skills}</p>
            <p className="font-medium">{t("coverage")} · {m.coverage}%</p>
            {!!m.met.length && <p>{t("met")} · {m.met.join(", ")}</p>}
            {!!m.unknown.length && <p>{t("unknown")} · {m.unknown.join(", ")}</p>}
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" onClick={() => act(m.ref,m.saved ? "REMOVE" : "SAVE")}>
                {t(m.saved ? "remove" : "save")}</Button>
              {m.response ? <strong>{t(m.response)}</strong> :
                <Button onClick={() => act(m.ref,"INVITE")}>{t("invite")}</Button>}
              {m.email && <span dir="ltr">{m.email}</span>}
            </div>
          </article>)}
        </>}
      </fieldset>
    </div>}
  </main>;
}
