"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  AdminApiError,
  adminApi,
  type AdminResumeItem,
  type AdminResumeProfile,
  type ResumeEditorPayload,
} from "@/lib/admin-api";
import {
  CheckboxField,
  ErrorNote,
  Field,
  inputClass,
  ListField,
  notify,
  TextArea,
  TextInput,
} from "@/components/admin/field";
import { MediaField } from "@/components/admin/media-field";
import { SortableList } from "@/components/admin/sortable-list";
import {
  RESUME_SECTIONS,
  SECTION_SPECS,
  sectionSetting,
  SKILL_GROUPS,
  type ResumeField,
  type ResumeSectionKey,
} from "@/lib/resume";

type Tab = "profile" | ResumeSectionKey;

const message = (caught: unknown, fallback: string) =>
  caught instanceof AdminApiError || caught instanceof Error ? caught.message : fallback;

export default function ResumeClient({ initial }: { initial: ResumeEditorPayload | null }) {
  const [profile, setProfile] = useState<AdminResumeProfile | null>(initial?.profile ?? null);
  const [items, setItems] = useState<AdminResumeItem[]>(initial?.items ?? []);
  const [tab, setTab] = useState<Tab>("profile");
  const [error, setError] = useState<string | null>(
    initial === null ? "Could not load the resume from the API." : null,
  );
  const [busy, setBusy] = useState(false);

  function apply(payload: ResumeEditorPayload) {
    setProfile(payload.profile);
    setItems(payload.items);
  }

  async function reload() {
    try {
      apply(await adminApi.getResume());
    } catch (caught) {
      setError(message(caught, "Could not load the resume."));
    }
  }

  async function importPortfolio() {
    setBusy(true);
    setError(null);
    try {
      const result = await adminApi.importResume();
      apply(result);
      const total = Object.values(result.imported).reduce((sum, n) => sum + n, 0);
      notify(
        total > 0
          ? `Imported ${total} ${total === 1 ? "entry" : "entries"} from the portfolio.`
          : "Nothing to import: every section already has entries.",
      );
    } catch (caught) {
      setError(message(caught, "Could not import from the portfolio."));
    } finally {
      setBusy(false);
    }
  }

  async function startEmpty() {
    setBusy(true);
    setError(null);
    try {
      setProfile(await adminApi.saveResumeProfile({}));
      notify("Started an empty resume.");
    } catch (caught) {
      setError(message(caught, "Could not start the resume."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="adm-page">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="adm-title">Resume</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            The CV at /resume. It has its own copy of your content, so you can tailor it without
            changing the portfolio. Changes go live as soon as you save.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {profile ? (
            <button type="button" onClick={() => void importPortfolio()} disabled={busy} className="adm-btn">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Download className="h-3.5 w-3.5" aria-hidden />}
              Import from portfolio
            </button>
          ) : null}
          <a href="/resume" target="_blank" rel="noopener noreferrer" className="adm-btn">
            Open public page <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        </div>
      </div>

      <ErrorNote>{error}</ErrorNote>

      {initial === null ? null : !profile ? (
        <section className="panel space-y-4 p-5">
          <h2 className="text-sm font-semibold">Set up your resume</h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Until you start, /resume shows a version built from your portfolio sections. Import copies
            your education, skills, experience, projects and certificates here so you can edit them.
            It only fills sections that are empty, so it never overwrites your edits.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void importPortfolio()} disabled={busy} className="adm-btn adm-btn-primary">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Download className="h-3.5 w-3.5" aria-hidden />}
              Import from portfolio
            </button>
            <button type="button" onClick={() => void startEmpty()} disabled={busy} className="adm-btn">
              Start empty
            </button>
          </div>
        </section>
      ) : (
        <>
          <div role="tablist" aria-label="Resume parts" className="mb-6 flex flex-wrap gap-1.5">
            {(["profile", ...RESUME_SECTIONS] as Tab[]).map((key) => {
              const label = key === "profile" ? "Profile" : sectionSetting(profile.sections, key).title;
              const count = key === "profile" ? null : items.filter((item) => item.section === key).length;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  onClick={() => setTab(key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    tab === key
                      ? "bg-primary text-primary-foreground"
                      : "border border-border text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  {label}
                  {count !== null ? <span className="ml-1.5 font-mono opacity-70">{count}</span> : null}
                </button>
              );
            })}
          </div>

          {tab === "profile" ? (
            <ProfilePanel key={profile.updatedAt} profile={profile} onSaved={setProfile} onError={setError} />
          ) : (
            <SectionPanel
              key={tab}
              section={tab}
              profile={profile}
              items={items.filter((item) => item.section === tab)}
              onProfile={setProfile}
              onItems={(next) => setItems((all) => [...all.filter((item) => item.section !== tab), ...next])}
              onReload={reload}
              onError={setError}
            />
          )}
        </>
      )}
    </div>
  );
}

/* -------------------------------- profile -------------------------------- */

const CONTACTS = [
  { key: "email", show: "showEmail", label: "Email", placeholder: "you@example.com" },
  { key: "phone", show: "showPhone", label: "Phone", placeholder: "+20 …" },
  { key: "location", show: "showLocation", label: "Location", placeholder: "Cairo, Egypt" },
  { key: "website", show: "showWebsite", label: "Portfolio link", placeholder: "https://…" },
  { key: "github", show: "showGithub", label: "GitHub", placeholder: "https://github.com/…" },
  { key: "linkedin", show: "showLinkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/…" },
] as const;

function ProfilePanel({
  profile,
  onSaved,
  onError,
}: {
  profile: AdminResumeProfile;
  onSaved: (profile: AdminResumeProfile) => void;
  onError: (message: string | null) => void;
}) {
  const [draft, setDraft] = useState(profile);
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<AdminResumeProfile>) => setDraft((current) => ({ ...current, ...patch }));

  async function save() {
    setSaving(true);
    onError(null);
    try {
      const { name, headline, summary, pdfUrl, usePdf } = draft;
      const body: Record<string, unknown> = { name, headline, summary, pdfUrl, usePdf };
      for (const { key, show } of CONTACTS) {
        body[key] = draft[key];
        body[show] = draft[show];
      }
      onSaved(await adminApi.saveResumeProfile(body));
      notify("Profile saved.");
    } catch (caught) {
      onError(message(caught, "Could not save the profile."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel space-y-5 p-5">
      <Field label="Name" htmlFor="rp-name" hint="Optional. Blank uses the name from Site config.">
        <TextInput id="rp-name" value={draft.name ?? ""} onChange={(name) => set({ name })} disabled={saving} />
      </Field>
      <Field label="Title" htmlFor="rp-headline" hint="Optional. The line under your name, e.g. Full-Stack Developer.">
        <TextInput id="rp-headline" value={draft.headline ?? ""} onChange={(headline) => set({ headline })} disabled={saving} />
      </Field>
      <Field label="Summary" htmlFor="rp-summary" hint="Optional. Two or three sentences at the top.">
        <TextArea id="rp-summary" rows={4} value={draft.summary ?? ""} onChange={(summary) => set({ summary })} disabled={saving} />
      </Field>

      <fieldset className="space-y-3">
        <legend className="eyebrow mb-2 text-foreground">Contact details</legend>
        <p className="text-[0.8125rem] text-muted-foreground">
          All optional. Only the ones marked Public appear on the page.
        </p>
        {CONTACTS.map(({ key, show, label, placeholder }) => (
          <div key={key} className="grid items-end gap-x-4 gap-y-1.5 sm:grid-cols-[1fr_auto]">
            <Field label={label} htmlFor={`rp-${key}`}>
              <TextInput
                id={`rp-${key}`}
                value={draft[key] ?? ""}
                onChange={(value) => set({ [key]: value })}
                placeholder={placeholder}
                disabled={saving}
              />
            </Field>
            <div className="pb-3">
              <CheckboxField label="Public" checked={draft[show]} onChange={(value) => set({ [show]: value })} disabled={saving} />
            </div>
          </div>
        ))}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="eyebrow mb-2 text-foreground">PDF</legend>
        <MediaField
          label="Your own PDF CV"
          kind="PDF"
          value={draft.pdfUrl ?? ""}
          onChange={(pdfUrl) => set({ pdfUrl })}
          hint="Optional. Upload a PDF or paste its address."
        />
        <CheckboxField
          label="Use this PDF for the Download PDF button"
          checked={draft.usePdf}
          onChange={(usePdf) => set({ usePdf })}
          disabled={saving}
        />
        <p className="text-[0.8125rem] text-muted-foreground">
          When off, or with no PDF, the button prints the page, which saves as a clean PDF.
        </p>
      </fieldset>

      <button type="button" onClick={() => void save()} disabled={saving} className="adm-btn adm-btn-primary">
        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
        {saving ? "Saving…" : "Save profile"}
      </button>
    </section>
  );
}

/* -------------------------------- sections ------------------------------- */

interface Draft {
  title: string;
  subtitle: string;
  location: string;
  period: string;
  detail: string;
  link: string;
  tags: string[];
  bullets: string[];
  visible: boolean;
}

const EMPTY: Draft = {
  title: "",
  subtitle: "",
  location: "",
  period: "",
  detail: "",
  link: "",
  tags: [],
  bullets: [],
  visible: true,
};

const toDraft = (item: AdminResumeItem): Draft => ({
  title: item.title,
  subtitle: item.subtitle ?? "",
  location: item.location ?? "",
  period: item.period ?? "",
  detail: item.detail ?? "",
  link: item.link ?? "",
  tags: item.tags,
  bullets: item.bullets,
  visible: item.visible,
});

/** The title, the fields this section uses, and the switch. Blank text is sent as is; the API stores it as none. */
function toPayload(section: ResumeSectionKey, draft: Draft) {
  const fields = Object.keys(SECTION_SPECS[section].fields) as ResumeField[];
  return {
    title: draft.title,
    visible: draft.visible,
    ...Object.fromEntries(fields.map((field) => [field, draft[field]])),
  };
}

function SectionPanel({
  section,
  profile,
  items,
  onProfile,
  onItems,
  onReload,
  onError,
}: {
  section: ResumeSectionKey;
  profile: AdminResumeProfile;
  items: AdminResumeItem[];
  onProfile: (profile: AdminResumeProfile) => void;
  onItems: (items: AdminResumeItem[]) => void;
  onReload: () => Promise<void>;
  onError: (message: string | null) => void;
}) {
  const spec = SECTION_SPECS[section];
  const setting = sectionSetting(profile.sections, section);
  const [title, setTitle] = useState(profile.sections[section]?.title ?? "");
  const [enabled, setEnabled] = useState(setting.enabled);
  const [savingSetting, setSavingSetting] = useState(false);

  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function saveSetting() {
    setSavingSetting(true);
    onError(null);
    try {
      const sections = { ...profile.sections, [section]: { title: title.trim(), enabled } };
      onProfile(await adminApi.saveResumeProfile({ sections }));
      notify("Section saved.");
    } catch (caught) {
      onError(message(caught, "Could not save the section."));
    } finally {
      setSavingSetting(false);
    }
  }

  function open(item: AdminResumeItem | null) {
    setDraft(item ? toDraft(item) : EMPTY);
    setFormError(null);
    setEditing(item ? item.id : "new");
  }

  async function save() {
    setSaving(true);
    setFormError(null);
    try {
      const body = toPayload(section, draft);
      if (editing === "new") {
        const created = await adminApi.createResumeItem(section, body);
        onItems([...items, created]);
        notify(`${capital(spec.noun)} added.`);
      } else if (editing) {
        const updated = await adminApi.updateResumeItem(section, editing, body);
        onItems(items.map((item) => (item.id === updated.id ? updated : item)));
        notify(`${capital(spec.noun)} saved.`);
      }
      setEditing(null);
    } catch (caught) {
      setFormError(message(caught, `Could not save the ${spec.noun}.`));
    } finally {
      setSaving(false);
    }
  }

  async function toggle(item: AdminResumeItem) {
    onError(null);
    try {
      const updated = await adminApi.updateResumeItem(section, item.id, { visible: !item.visible });
      onItems(items.map((row) => (row.id === updated.id ? updated : row)));
    } catch (caught) {
      onError(message(caught, "Could not change it."));
    }
  }

  async function remove(item: AdminResumeItem) {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    onError(null);
    try {
      await adminApi.deleteResumeItem(section, item.id);
      onItems(items.filter((row) => row.id !== item.id));
      if (editing === item.id) setEditing(null);
      notify(`${capital(spec.noun)} deleted.`);
    } catch (caught) {
      onError(message(caught, "Could not delete it."));
    }
  }

  async function reorder(ids: string[]) {
    const previous = items;
    onItems(ids.map((id, order) => ({ ...items.find((item) => item.id === id)!, order })));
    try {
      await adminApi.reorderResumeItems(section, ids);
      notify("Order saved.");
    } catch (caught) {
      onItems(previous);
      onError(message(caught, "Could not save the new order."));
      await onReload();
    }
  }

  const move = (index: number, by: number) => {
    const ids = items.map((item) => item.id);
    const [id] = ids.splice(index, 1);
    ids.splice(index + by, 0, id);
    void reorder(ids);
  };

  const has = (field: ResumeField) => field in spec.fields;
  const label = (field: ResumeField) => spec.fields[field] ?? field;

  return (
    <div className="space-y-6">
      <section className="panel grid items-end gap-4 p-5 sm:grid-cols-[1fr_auto_auto]">
        <Field label="Section title" htmlFor={`rs-title-${section}`} hint={`Blank uses "${spec.title}".`}>
          <TextInput id={`rs-title-${section}`} value={title} onChange={setTitle} placeholder={spec.title} disabled={savingSetting} />
        </Field>
        <div className="pb-3 sm:pb-8">
          <CheckboxField label="Show this section" checked={enabled} onChange={setEnabled} disabled={savingSetting} />
        </div>
        <div className="sm:pb-7">
          <button type="button" onClick={() => void saveSetting()} disabled={savingSetting} className="adm-btn">
            {savingSetting ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
            Save section
          </button>
        </div>
      </section>

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Drag the handle or use the arrows to reorder. Hidden entries stay here but not on the page.
        </p>
        <button type="button" onClick={() => open(null)} className="adm-btn adm-btn-primary shrink-0">
          <Plus className="h-3.5 w-3.5" aria-hidden /> Add {spec.noun}
        </button>
      </div>

      {editing ? (
        <section className="panel space-y-4 p-5" aria-label={editing === "new" ? `New ${spec.noun}` : `Edit ${spec.noun}`}>
          <h2 className="text-sm font-semibold">{editing === "new" ? `New ${spec.noun}` : `Edit ${spec.noun}`}</h2>

          <Field label={spec.titleLabel} htmlFor="ri-title">
            <input
              id="ri-title"
              value={draft.title}
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              list={section === "skills" ? "ri-groups" : undefined}
              disabled={saving}
              className={inputClass}
            />
          </Field>
          {section === "skills" ? (
            <datalist id="ri-groups">
              {SKILL_GROUPS.map((group) => (
                <option key={group} value={group} />
              ))}
            </datalist>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            {(["subtitle", "location", "period", "detail"] as const).filter(has).map((field) => (
              <Field key={field} label={label(field)} htmlFor={`ri-${field}`} hint="Optional.">
                <TextInput
                  id={`ri-${field}`}
                  value={draft[field]}
                  onChange={(value) => setDraft({ ...draft, [field]: value })}
                  disabled={saving}
                />
              </Field>
            ))}
          </div>

          {has("link") ? (
            <Field label={label("link")} htmlFor="ri-link" hint="Optional. An https address.">
              <TextInput id="ri-link" value={draft.link} onChange={(link) => setDraft({ ...draft, link })} placeholder="https://…" disabled={saving} />
            </Field>
          ) : null}

          {has("tags") ? (
            <ListField
              label={label("tags")}
              value={draft.tags}
              onChange={(tags) => setDraft({ ...draft, tags })}
              hint={section === "skills" ? "Comma separated." : "Optional. Comma separated."}
            />
          ) : null}

          {has("bullets") ? (
            <BulletsField label={label("bullets")} value={draft.bullets} onChange={(bullets) => setDraft({ ...draft, bullets })} disabled={saving} />
          ) : null}

          <CheckboxField label="Show on the page" checked={draft.visible} onChange={(visible) => setDraft({ ...draft, visible })} disabled={saving} />

          <ErrorNote>{formError}</ErrorNote>

          <div className="flex gap-2">
            <button type="button" onClick={() => void save()} disabled={saving} className="adm-btn adm-btn-primary">
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
              {saving ? "Saving…" : "Save"}
            </button>
            <button type="button" onClick={() => setEditing(null)} disabled={saving} className="adm-btn">
              Cancel
            </button>
          </div>
        </section>
      ) : null}

      {items.length === 0 ? (
        <p className="py-6 text-sm text-muted-foreground">
          Nothing here yet. The section stays off the page until it has an entry.
        </p>
      ) : (
        <SortableList
          items={items}
          onReorder={(ids) => void reorder(ids)}
          renderItem={(item, handle) => {
            const index = items.indexOf(item);
            const line = [item.subtitle, item.period, item.tags.length ? item.tags.join(", ") : null]
              .filter(Boolean)
              .join(" · ");
            return (
              <div className={`panel flex items-center gap-2 p-3 sm:gap-3 sm:p-4 ${item.visible ? "" : "opacity-60"}`}>
                {handle}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  {line ? <p className="truncate text-[11px] text-muted-foreground">{line}</p> : null}
                </div>
                <IconButton label={`Move ${item.title} up`} disabled={index === 0} onClick={() => move(index, -1)}>
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden />
                </IconButton>
                <IconButton label={`Move ${item.title} down`} disabled={index === items.length - 1} onClick={() => move(index, 1)}>
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden />
                </IconButton>
                <IconButton label={item.visible ? `Hide ${item.title}` : `Show ${item.title}`} pressed={!item.visible} onClick={() => void toggle(item)}>
                  {item.visible ? <Eye className="h-3.5 w-3.5" aria-hidden /> : <EyeOff className="h-3.5 w-3.5" aria-hidden />}
                </IconButton>
                <IconButton label={`Edit ${item.title}`} onClick={() => open(item)}>
                  <Pencil className="h-3.5 w-3.5" aria-hidden />
                </IconButton>
                <IconButton label={`Delete ${item.title}`} danger onClick={() => void remove(item)}>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                </IconButton>
              </div>
            );
          }}
        />
      )}
    </div>
  );
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function IconButton({
  label,
  onClick,
  disabled,
  danger,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  pressed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      className={`rounded-md p-1.5 text-muted-foreground transition-colors disabled:opacity-30 ${
        danger ? "hover:bg-destructive/10 hover:text-destructive" : "hover:bg-muted hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

/** One field per line, with buttons to add, remove and move lines. */
function BulletsField({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
}) {
  const update = (index: number, text: string) => onChange(value.map((line, i) => (i === index ? text : line)));
  const move = (index: number, by: number) => {
    const next = [...value];
    const [line] = next.splice(index, 1);
    next.splice(index + by, 0, line);
    onChange(next);
  };

  return (
    <fieldset className="space-y-2">
      <legend className="eyebrow mb-1.5 text-foreground">{label}</legend>
      {value.map((line, index) => (
        <div key={index} className="flex items-start gap-1.5">
          <textarea
            aria-label={`${label}, line ${index + 1}`}
            value={line}
            rows={2}
            onChange={(event) => update(index, event.target.value)}
            disabled={disabled}
            className={`${inputClass} min-h-0 resize-y`}
          />
          <div className="flex flex-col">
            <IconButton label={`Move line ${index + 1} up`} disabled={disabled || index === 0} onClick={() => move(index, -1)}>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden />
            </IconButton>
            <IconButton label={`Move line ${index + 1} down`} disabled={disabled || index === value.length - 1} onClick={() => move(index, 1)}>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden />
            </IconButton>
          </div>
          <IconButton label={`Remove line ${index + 1}`} danger disabled={disabled} onClick={() => onChange(value.filter((_, i) => i !== index))}>
            <X className="h-3.5 w-3.5" aria-hidden />
          </IconButton>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, ""])} disabled={disabled || value.length >= 20} className="adm-btn">
        <Plus className="h-3.5 w-3.5" aria-hidden /> Add a line
      </button>
      <p className="text-[0.8125rem] text-muted-foreground">Optional. Empty lines are dropped when you save. Up to 20.</p>
    </fieldset>
  );
}
