"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Star, Trash2 } from "lucide-react";
import {
  AdminApiError,
  adminApi,
  PROJECT_STATUS_LABELS,
  type AdminProject,
  type ProjectStatus,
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
import { StatusBadge } from "@/components/ui/status-badge";
import { SortableList } from "@/components/admin/sortable-list";
import { useOpenDeepLink } from "@/components/admin/use-open-deep-link";

interface ProjectDraft {
  title: string;
  description: string;
  highlight: string;
  technologies: string[];
  category: string;
  featured: boolean;
  status: ProjectStatus;
  imageUrl: string;
  githubUrl: string;
  demoUrl: string;
  body: string;
  /** One media reference per line. */
  gallery: string;
}

/** The statuses on offer. "Live" (DEPLOYED) stays available to a project that has it. */
const STATUS_OPTIONS: ProjectStatus[] = ["COMPLETED", "IN_PROGRESS"];

const EMPTY: ProjectDraft = {
  title: "",
  description: "",
  highlight: "",
  technologies: [],
  category: "",
  featured: false,
  status: "IN_PROGRESS",
  imageUrl: "",
  githubUrl: "",
  demoUrl: "",
  body: "",
  gallery: "",
};

function toDraft(project: AdminProject): ProjectDraft {
  return {
    title: project.title,
    description: project.description,
    highlight: project.highlight ?? "",
    technologies: project.technologies,
    category: project.category,
    featured: project.featured,
    status: project.status,
    imageUrl: project.imageUrl ?? "",
    githubUrl: project.githubUrl ?? "",
    demoUrl: project.demoUrl ?? "",
    body: project.body ?? "",
    gallery: (project.gallery ?? []).join("\n"),
  };
}

/** Strips empty strings so PATCH does not null out fields the user left blank. */
function toPayload(draft: ProjectDraft) {
  return {
    title: draft.title.trim(),
    description: draft.description.trim(),
    highlight: draft.highlight.trim() || null,
    technologies: draft.technologies,
    category: draft.category.trim(),
    featured: draft.featured,
    status: draft.status,
    imageUrl: draft.imageUrl.trim() || null,
    githubUrl: draft.githubUrl.trim() || null,
    demoUrl: draft.demoUrl.trim() || null,
    body: draft.body.trim(),
    gallery: draft.gallery
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
  };
}

export default function AdminProjectsClient({
  initialItems,
  initialCategories,
  deepLinkId = null,
  openNew = false,
}: {
  initialItems: AdminProject[] | null;
  initialCategories: string[] | null;
  /** `?id=` from the dashboard search — opens that project's editor. */
  deepLinkId?: string | null;
  /** `?new=1` from the dashboard quick action — opens a blank draft. */
  openNew?: boolean;
}) {
  const [items, setItems] = useState<AdminProject[]>(initialItems ?? []);
  const [categories, setCategories] = useState<string[]>(initialCategories ?? []);
  // A null initial payload means the server-side fetch failed; show that rather
  // than an empty list that looks like "no projects yet".
  const [loadError, setLoadError] = useState<string | null>(
    initialItems === null ? "Could not load projects from the API." : null,
  );
  const [error, setError] = useState<string | null>(null);
  const setNotice = notify;

  // null = list view; "new" = blank draft; an id = editing that project.
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<ProjectDraft>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  /** Refetch after a mutation. Never called on mount — see the page's server fetch. */
  async function load() {
    try {
      const [projects, cats] = await Promise.all([
        adminApi.listProjects(),
        adminApi.projectCategories(),
      ]);
      setItems(projects.items);
      setCategories(cats.categories);
      setLoadError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load projects.");
    }
  }

  async function handleReorder(ids: string[]) {
    const previous = items;
    // Optimistic: reflect the drop immediately, then confirm with the server.
    setItems((current) => ids.map((id) => current.find((p) => p.id === id)!).filter(Boolean));
    try {
      const res = await adminApi.reorderProjects(ids);
      setItems(res.items);
      setNotice("Order saved.");
    } catch (caught) {
      setItems(previous);
      setError(caught instanceof Error ? caught.message : "Could not save the new order.");
    }
  }

  function startCreate() {
    setDraft(EMPTY);
    setFormError(null);
    setEditing("new");
  }

  function startEdit(project: AdminProject) {
    setDraft(toDraft(project));
    setFormError(null);
    setEditing(project.id);
  }

  async function handleSave() {
    setSaving(true);
    setFormError(null);
    try {
      if (editing === "new") {
        await adminApi.createProject(toPayload(draft));
        setNotice("Project created.");
      } else if (editing) {
        await adminApi.updateProject(editing, toPayload(draft));
        setNotice("Project updated.");
      }
      setEditing(null);
      await load();
    } catch (caught) {
      setFormError(
        caught instanceof AdminApiError ? caught.message : "Could not save the project.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project: AdminProject) {
    if (!window.confirm(`Delete "${project.title}"? This cannot be undone.`)) return;
    setError(null);
    try {
      await adminApi.deleteProject(project.id);
      if (editing === project.id) setEditing(null);
      setNotice("Project deleted.");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete the project.");
    }
  }

  useOpenDeepLink({
    items,
    targetId: deepLinkId,
    openNew,
    startEdit,
    startCreate,
    onUnresolved: () => setNotice("That project no longer exists — showing the full list."),
  });

  const isLive = items.find((project) => project.id === editing)?.status === "DEPLOYED";
  const statusOptions: ProjectStatus[] = isLive ? ["DEPLOYED", ...STATUS_OPTIONS] : STATUS_OPTIONS;

  return (
    <div className="adm-page">

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="adm-title">Projects</h1>
          <p className="mt-2 mb-6 max-w-2xl text-sm text-muted-foreground">
            Drag the handle to reorder. Changes go live immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="adm-btn adm-btn-primary"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden />
          Add project
        </button>
      </div>

      <ErrorNote>{error ?? loadError}</ErrorNote>

      {editing ? (
        <section className="panel mb-6 space-y-4 p-5">
          <h2 className="text-sm font-semibold">
            {editing === "new" ? "New project" : "Edit project"}
          </h2>

          <Field label="Title" htmlFor="p-title">
            <TextInput
              id="p-title"
              value={draft.title}
              onChange={(title) => setDraft({ ...draft, title })}
              disabled={saving}
            />
          </Field>

          <Field label="Description" htmlFor="p-desc">
            <TextArea
              id="p-desc"
              value={draft.description}
              onChange={(description) => setDraft({ ...draft, description })}
              disabled={saving}
            />
          </Field>

          <Field
            label="Highlight"
            htmlFor="p-highlight"
            hint="Optional. One short result, shown with a check mark under the title."
          >
            <TextInput
              id="p-highlight"
              value={draft.highlight}
              onChange={(highlight) => setDraft({ ...draft, highlight })}
              placeholder="e.g. 1,200+ registered users"
              disabled={saving}
            />
          </Field>

          <Field
            label="Category"
            htmlFor="p-cat"
            hint="Free text. Existing values are offered as suggestions so new ones need no migration."
          >
            <TextInput
              id="p-cat"
              value={draft.category}
              onChange={(category) => setDraft({ ...draft, category })}
              placeholder="e.g. Full-Stack"
              disabled={saving}
            />
          </Field>

          {categories.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setDraft({ ...draft, category })}
                  disabled={saving}
                  className="rounded-full border border-border px-2.5 py-0.5 text-[11px] transition-colors hover:border-foreground hover:bg-accent"
                >
                  {category}
                </button>
              ))}
            </div>
          ) : null}

          <Field
            label="Status"
            htmlFor="p-status"
            hint={
              isLive
                ? "Shown as a badge on the site. While this project is Live, its demo URL is also watched for uptime."
                : "Shown as a badge on the site."
            }
          >
            <select
              id="p-status"
              value={draft.status}
              onChange={(event) => setDraft({ ...draft, status: event.target.value as ProjectStatus })}
              disabled={saving}
              className={inputClass}
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {PROJECT_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </Field>

          <ListField
            label="Technologies"
            value={draft.technologies}
            onChange={(technologies) => setDraft({ ...draft, technologies })}
            placeholder="React, NestJS, PostgreSQL"
            hint="Comma separated."
          />

          <MediaField
            label="Image URL"
            kind="IMAGE"
            value={draft.imageUrl}
            onChange={(imageUrl) => setDraft({ ...draft, imageUrl })}
            hint="Optional. New field — existing seeded projects have none."
          />
          <MediaField
            label="GitHub URL"
            value={draft.githubUrl}
            onChange={(githubUrl) => setDraft({ ...draft, githubUrl })}
            hint="Optional. Must be https."
          />
          <MediaField
            label="Demo URL"
            value={draft.demoUrl}
            onChange={(demoUrl) => setDraft({ ...draft, demoUrl })}
            hint="Optional. Must be https."
          />

          <Field
            label="Project page: write-up"
            htmlFor="pr-body"
            hint="Optional. Shown on the project's own page under the summary. Leave a blank line between paragraphs, start a line with ## for a heading, and wrap words in ==double equals== to mark them."
          >
            <TextArea
              id="pr-body"
              rows={10}
              value={draft.body}
              onChange={(body) => setDraft({ ...draft, body })}
              placeholder={"## The problem\nWhat needed solving, and for whom.\n\n## What I built\nThe approach and the parts that mattered.\n\n## Result\nWhat changed once it shipped."}
              disabled={saving}
            />
          </Field>

          <Field
            label="Project page: more screenshots"
            htmlFor="pr-gallery"
            hint="Optional, up to 12. One image address per line: upload in Media, then paste the copied URL here."
          >
            <TextArea
              id="pr-gallery"
              rows={3}
              value={draft.gallery}
              onChange={(gallery) => setDraft({ ...draft, gallery })}
              placeholder={"https://…/screen-1.png\nhttps://…/screen-2.png"}
              disabled={saving}
            />
          </Field>

          <CheckboxField
            label="Featured"
            checked={draft.featured}
            onChange={(featured) => setDraft({ ...draft, featured })}
          />

          <ErrorNote>{formError}</ErrorNote>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="adm-btn adm-btn-primary"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              disabled={saving}
              className="adm-btn"
            >
              Cancel
            </button>
          </div>
        </section>
      ) : null}

      {initialItems === null ? null : items.length === 0 ? (
        <p className="py-10 text-sm text-muted-foreground">
          No projects yet. Add one to get started.
        </p>
      ) : (
        <SortableList
          items={items}
          onReorder={(ids) => void handleReorder(ids)}
          renderItem={(project, handle) => (
            <div className="panel flex items-center gap-3 p-4">
              {handle}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium">{project.title}</span>
                  {project.featured ? (
                    <Star
                      className="h-3.5 w-3.5 shrink-0 fill-marker text-foreground"
                      aria-label="Featured"
                    />
                  ) : null}
                </div>
                <div className="mt-1 flex items-center gap-3">
                  <StatusBadge status={project.status} />
                  <p className="truncate text-[11px] text-muted-foreground">
                    {project.category}
                    {project.technologies.length > 0
                      ? ` · ${project.technologies.join(", ")}`
                      : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => startEdit(project)}
                aria-label={`Edit ${project.title}`}
                className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(project)}
                aria-label={`Delete ${project.title}`}
                className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
              </button>
            </div>
          )}
        />
      )}
    </div>
  );
}