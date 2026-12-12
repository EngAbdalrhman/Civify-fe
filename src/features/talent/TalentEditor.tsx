"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { LockKeyhole } from "lucide-react";
import { Link } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { talent, type Facts, type Profile, type Source } from "@/services/talent.service";

const blank = { title: "", roles: "", skills: "" };
const field = "mt-2 block w-full rounded-md border bg-background px-3 py-2 font-normal focus-visible:outline-primary";

export default function TalentEditor() {
  const t = useTranslations("talent");
  const [profile, setProfile] = useState<Profile>();
  const [facts, setFacts] = useState<Facts>(blank);
  const [source, setSource] = useState<Source | null>(null);
  const [selected, setSelected] = useState("");
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    talent.get().then(data => {
      if (!active) return;
      setProfile(data);
      setFacts(data.current?.facts ?? blank);
      setSource(data.current?.source ?? null);
      setSelected(data.current?.source?.id ?? "");
    }).catch(() => { if (active) setMessage(t("error")); });
    return () => { active = false; };
  }, [t]);

  const current = profile?.current;
  const choice = profile?.choices.find(c => c.id === selected);
  const pending = selected !== (source?.id ?? "");
  const approved = !dirty && current?.approved;
  const valid = facts.title.trim() && facts.title.length <= 160 &&
    facts.roles.length <= 1500 && facts.skills.length <= 1500;

  async function run(action: "import" | "save" | "approve") {
    if (!profile || busy) return;
    setBusy(true);
    setMessage("");
    try {
      if (action === "import") {
        if (!choice || (dirty && !window.confirm(t("replace")))) return;
        const ref = { id: choice.id, updatedAt: choice.updatedAt };
        setFacts(await talent.preview(ref));
        setSource(ref);
        setDirty(true);
      } else {
        const revision = current?.revision ?? 0;
        const version = action === "save"
          ? await talent.save(revision, facts, source)
          : await talent.approve(revision);
        setProfile({ ...profile, current: version });
        setDirty(false);
        setMessage(t(version.approved ? "approved" : "saved"));
      }
    } catch (e) {
      const status = (e as { status?: number }).status;
      setMessage(t(status === 409 || status === 404 ? "stale" : status === 422 ? "invalid" : "error"));
    } finally {
      setBusy(false);
    }
  }

  if (!profile) return <div role="status">{message || t("loading")}
    {message && <Button onClick={() => window.location.reload()}>{t("reload")}</Button>}
  </div>;

  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <Link href="/app/resumes" className="text-sm text-primary underline">{t("back")}</Link>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">{t("name")}</h1>
        <p className="max-w-prose text-muted-foreground">{t("intro")}</p>
      </header>
      <fieldset disabled={busy} className="flex min-w-0 flex-wrap items-end gap-3 border-y py-5">
        <label className="min-w-0 flex-1 basis-64 font-medium">{t("cv")}
          <select className={field} value={selected} onChange={e => {
            setSelected(e.target.value);
            setMessage("");
            if (!e.target.value && source) { setSource(null); setDirty(true); }
          }}>
            <option value="">{t("manual")}</option>
            {profile.choices.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </label>
        <Button variant="outline" disabled={!choice} onClick={() => run("import")}>{t("load")}</Button>
      </fieldset>
      <div className="grid gap-8 lg:grid-cols-2">
        <fieldset disabled={busy || pending} className="min-w-0 space-y-4">
          <p className="text-sm text-muted-foreground">{t("hint")}</p>
          {(["title", "roles", "skills"] as const).map(key => (
            <label className="block font-medium" key={key}>{t(key)}
              <textarea className={field} dir="auto" rows={key === "title" ? 1 : 4}
                maxLength={key === "title" ? 160 : 1500} value={facts[key]}
                onChange={e => {
                  setFacts({ ...facts, [key]: e.target.value });
                  setDirty(true);
                  setMessage("");
                }} />
            </label>
          ))}
        </fieldset>
        <aside className="min-w-0 self-start border-s-4 border-primary bg-muted/40 p-6">
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <h2>{t("preview")}</h2>
            <span className="flex items-center gap-2"><LockKeyhole size={15}/>{t(approved ? "approved" : "private")}</span>
          </div>
          <h3 dir="auto" className="mt-6 break-words text-2xl font-semibold">{facts.title || t("empty")}</h3>
          {(["roles", "skills"] as const).map(key => facts[key] && (
            <div key={key} className="mt-5 border-t pt-4">
              <h4 className="mb-1 font-medium">{t(key)}</h4>
              <p dir="auto" className="whitespace-pre-wrap break-words">{facts[key]}</p>
            </div>
          ))}
        </aside>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button disabled={busy || pending || !dirty || !valid} onClick={() => run("save")}>{t("save")}</Button>
        <Button variant="outline" disabled={busy || pending || dirty || !current || approved}
          onClick={() => run("approve")}>{t("approve")}</Button>
        <span role="status">{message}</span>
      </div>
    </main>
  );
}
