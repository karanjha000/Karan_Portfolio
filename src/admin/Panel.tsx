import { useState, useEffect, useCallback } from "react";

type Tab = "profile" | "contact" | "experience" | "skills" | "resume";

interface Props { token: string; onLogout: () => void; }

/** Generic authed API call */
async function api(path: string, body: object, token: string) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, token }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data;
}

export function Panel({ token, onLogout }: Props) {
  const [tab, setTab]           = useState<Tab>("profile");
  const [data, setData]         = useState<Record<string, any>>({});
  const [status, setStatus]     = useState("");
  const [loading, setLoading]   = useState(true);

  // Load current data
  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/data", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) { onLogout(); return; }
      setData(await res.json());
    } catch { setStatus("⚠️ Failed to load data"); }
    finally { setLoading(false); }
  }, [token, onLogout]);

  useEffect(() => { loadData(); }, [loadData]);

  const toast = (msg: string) => { setStatus(msg); setTimeout(() => setStatus(""), 4000); };

  const save = async (section: string, payload: unknown) => {
    try {
      await api("/api/admin/save", { section, data: payload }, token);
      toast("✅ Saved successfully");
      loadData();
    } catch (e: any) { toast(`❌ ${e.message}`); }
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "profile",    label: "👤 Profile"    },
    { id: "contact",    label: "📞 Contact"    },
    { id: "experience", label: "💼 Experience" },
    { id: "skills",     label: "🛠️ Skills"     },
    { id: "resume",     label: "📄 Resume"     },
  ];

  return (
    <div className="a-panel">
      <header className="a-header">
        <span className="a-header-title">⚡ Admin</span>
        <button className="a-btn-ghost" onClick={onLogout}>Sign out</button>
      </header>

      <nav className="a-tabs">
        {tabs.map(t => (
          <button key={t.id} className={`a-tab${tab === t.id ? " a-tab-active" : ""}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>

      {status && <div className="a-toast">{status}</div>}

      {loading ? (
        <div className="a-loading">Loading…</div>
      ) : (
        <div className="a-body">
          {tab === "profile"    && <ProfileSection    data={data.profile ?? {}}    onSave={p => save("profile", p)} />}
          {tab === "contact"    && <ContactSection    data={data.contact ?? []}    onSave={p => save("contact", p)} />}
          {tab === "experience" && <ExperienceSection data={data.experience ?? {}} onSave={p => save("experience", p)} />}
          {tab === "skills"     && <SkillsSection     data={data.skills ?? {}}     onSave={p => save("skills", p)} />}
          {tab === "resume"     && <ResumeSection token={token} onDone={toast} />}
        </div>
      )}
    </div>
  );
}

/* ─── Profile Section ─── */
function ProfileSection({ data, onSave }: { data: any; onSave: (d: any) => void }) {
  const [form, setForm] = useState({ name: "", role: "", tagline: "", about: "", quickStack: "", ...data });
  useEffect(() => setForm({ name: "", role: "", tagline: "", about: "", quickStack: "", ...data }), [data]);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f: Record<string, any>) => ({ ...f, [k]: e.target.value }));

  return (
    <form className="a-form" onSubmit={e => { e.preventDefault(); onSave({ ...form, quickStack: form.quickStack.split(",").map((s:string) => s.trim()).filter(Boolean) }); }}>
      <Field label="Full Name"      value={form.name}       onChange={set("name")}       />
      <Field label="Role / Title"   value={form.role}       onChange={set("role")}       />
      <Field label="Tagline"        value={form.tagline}    onChange={set("tagline")}    />
      <Field label="About (bio)"    value={form.about}      onChange={set("about")}      textarea />
      <Field label="Quick Stack (comma-separated)" value={Array.isArray(form.quickStack) ? form.quickStack.join(", ") : form.quickStack} onChange={set("quickStack")} />
      <button className="a-btn a-btn-primary" type="submit">Save Profile</button>
    </form>
  );
}

/* ─── Contact Section ─── */
function ContactSection({ data, onSave }: { data: any[]; onSave: (d: any) => void }) {
  const [items, setItems] = useState<any[]>(data.length ? data : [{ label: "", value: "", href: "", external: false }]);
  useEffect(() => setItems(data.length ? data : [{ label: "", value: "", href: "", external: false }]), [data]);

  const update = (i: number, k: string, v: string | boolean) =>
    setItems(arr => arr.map((item, idx) => idx === i ? { ...item, [k]: v } : item));
  const add    = () => setItems(arr => [...arr, { label: "", value: "", href: "", external: false }]);
  const remove = (i: number) => setItems(arr => arr.filter((_, idx) => idx !== i));

  return (
    <form className="a-form" onSubmit={e => { e.preventDefault(); onSave(items); }}>
      {items.map((item, i) => (
        <div key={i} className="a-group">
          <div className="a-group-header">
            <span className="a-group-title">Entry {i + 1}</span>
            <button type="button" className="a-btn-ghost a-btn-sm" onClick={() => remove(i)}>Remove</button>
          </div>
          <Field label="Label"  value={item.label} onChange={e => update(i, "label", e.target.value)} />
          <Field label="Value (display text)"  value={item.value} onChange={e => update(i, "value", e.target.value)} />
          <Field label="href / URL" value={item.href}  onChange={e => update(i, "href",  e.target.value)} />
          <label className="a-check">
            <input type="checkbox" checked={!!item.external} onChange={e => update(i, "external", e.target.checked)} />
            Opens in new tab (external link)
          </label>
        </div>
      ))}
      <button type="button" className="a-btn a-btn-ghost" onClick={add}>+ Add Entry</button>
      <button className="a-btn a-btn-primary" type="submit">Save Contact</button>
    </form>
  );
}

/* ─── Experience Section ─── */
function ExperienceSection({ data, onSave }: { data: any; onSave: (d: any) => void }) {
  const [form, setForm] = useState<Record<string, any>>({ organization: "", duration: "", focusAreas: "", projectName: "", projectType: "", projectRole: "", projectNote: "", projectRepoId: "", ...flatExp(data) });
  useEffect(() => setForm({ organization: "", duration: "", focusAreas: "", projectName: "", projectType: "", projectRole: "", projectNote: "", projectRepoId: "", ...flatExp(data) }), [data]);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f: Record<string, any>) => ({ ...f, [k]: e.target.value }));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      organization: form.organization,
      duration:     form.duration,
      focusAreas:   form.focusAreas.split(",").map((s: string) => s.trim()).filter(Boolean),
      project: {
        name:    form.projectName,
        type:    form.projectType,
        role:    form.projectRole,
        note:    form.projectNote,
        repoId:  form.projectRepoId,
      },
    });
  };

  return (
    <form className="a-form" onSubmit={handleSave}>
      <Field label="Organization"              value={form.organization}  onChange={set("organization")} />
      <Field label="Duration"                  value={form.duration}      onChange={set("duration")}     />
      <Field label="Focus Areas (comma-sep.)"  value={form.focusAreas}    onChange={set("focusAreas")}   />
      <div className="a-section-label">Project Details</div>
      <Field label="Project Name"   value={form.projectName}   onChange={set("projectName")}   />
      <Field label="Project Type"   value={form.projectType}   onChange={set("projectType")}   />
      <Field label="Your Role"      value={form.projectRole}   onChange={set("projectRole")}   />
      <Field label="Note"           value={form.projectNote}   onChange={set("projectNote")}   textarea />
      <Field label="GitHub Repo ID" value={form.projectRepoId} onChange={set("projectRepoId")} />
      <button className="a-btn a-btn-primary" type="submit">Save Experience</button>
    </form>
  );
}

function flatExp(d: any) {
  if (!d) return {};
  return {
    organization: d.organization ?? "",
    duration:     d.duration     ?? "",
    focusAreas:   Array.isArray(d.focusAreas) ? d.focusAreas.join(", ") : "",
    projectName:   d.project?.name   ?? "",
    projectType:   d.project?.type   ?? "",
    projectRole:   d.project?.role   ?? "",
    projectNote:   d.project?.note   ?? "",
    projectRepoId: d.project?.repoId ?? "",
  };
}

const SKILL_CATS = ["Languages", "Frontend", "Backend", "Database", "DevOps", "Others"] as const;

/* ─── Skills Section ─── */
function SkillsSection({ data, onSave }: { data: Record<string, string[]>; onSave: (d: any) => void }) {
  const init = (d: Record<string, string[]>) =>
    Object.fromEntries(SKILL_CATS.map(c => [c, Array.isArray(d?.[c]) ? d[c].join(", ") : ""]));
  const [form, setForm] = useState(() => init(data));
  useEffect(() => setForm(init(data)), [data]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const out: Record<string, string[]> = {};
    for (const c of SKILL_CATS) {
      const items = (form[c] || "").split(",").map(s => s.trim()).filter(Boolean);
      if (items.length) out[c] = items;
    }
    onSave(out);
  };

  return (
    <form className="a-form" onSubmit={handleSave}>
      <p className="a-hint">Comma-separated list for each category.</p>
      {SKILL_CATS.map(cat => (
        <Field
          key={cat}
          label={cat}
          value={form[cat] || ""}
          onChange={e => setForm(f => ({ ...f, [cat]: e.target.value }))}
        />
      ))}
      <button className="a-btn a-btn-primary" type="submit">Save Skills</button>
    </form>
  );
}

/* ─── Resume Section ─── */
function ResumeSection({ token, onDone }: { token: string; onDone: (msg: string) => void }) {
  const [file, setFile]       = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    try {
      const base64 = await toBase64(file);
      await fetch("/api/admin/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64, token }),
      }).then(async res => {
        const d = await res.json();
        if (!res.ok) throw new Error(d.error ?? "Upload failed");
      });
      onDone("✅ Resume uploaded — redeploy in ~1 min");
      setFile(null);
      (e.target as HTMLFormElement).reset();
    } catch (err: any) {
      onDone(`❌ ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="a-form" onSubmit={handleUpload}>
      <p className="a-hint">Upload a new resume PDF. It goes live after Vercel redeploys (~1 min).</p>
      <label className="a-file-label">
        <input type="file" accept=".pdf" required onChange={e => setFile(e.target.files?.[0] ?? null)} />
        {file ? `📎 ${file.name}` : "Tap to choose PDF"}
      </label>
      <button className="a-btn a-btn-primary" type="submit" disabled={!file || loading}>
        {loading ? "Uploading…" : "Upload Resume"}
      </button>
    </form>
  );
}

/* ─── Shared Field ─── */
function Field({ label, value, onChange, textarea }: { label: string; value: string; onChange: (e: any) => void; textarea?: boolean }) {
  return (
    <label className="a-field">
      <span className="a-label">{label}</span>
      {textarea
        ? <textarea className="a-input a-textarea" value={value} onChange={onChange} rows={4} />
        : <input    className="a-input"            value={value} onChange={onChange} />}
    </label>
  );
}

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve((reader.result as string).split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
