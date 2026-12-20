"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { ErrorNote, Field, notify, TextInput } from "@/components/admin/field";
import { adminApi, AdminApiError } from "@/lib/admin-api";

export interface DashboardMetrics {
  testCoverage: number | null;
  /** Like "2026-12-20". */
  testCoverageDate: string | null;
}

/** The numbers the dashboard has no automatic source for. */
export default function MetricsClient({ initial }: { initial: DashboardMetrics | null }) {
  const [coverage, setCoverage] = useState(initial?.testCoverage?.toString() ?? "");
  const [date, setDate] = useState(initial?.testCoverageDate ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const empty = coverage.trim() === "";
      const saved = await adminApi.updateDashboardMetrics({
        testCoverage: empty ? null : Number(coverage),
        // A number without a date was measured today.
        testCoverageDate: empty ? null : date || new Date().toLocaleDateString("en-CA"),
      });
      setCoverage(saved.testCoverage?.toString() ?? "");
      setDate(saved.testCoverageDate ?? "");
      notify("Dashboard metrics saved.");
    } catch (caught) {
      setError(caught instanceof AdminApiError ? caught.message : "Could not save the metrics.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="adm-page">
      <h1 className="adm-title">Dashboard metrics</h1>
      <p className="mt-2 mb-6 max-w-2xl text-sm text-muted-foreground">
        Numbers the dashboard cannot measure by itself. They carry a &ldquo;Manual&rdquo; tag there. Every other
        number is read from GitHub, your content or the site.
      </p>

      <ErrorNote>{error ?? (initial === null ? "Could not load the metrics." : null)}</ErrorNote>

      {initial === null ? null : (
        // Checked by the API, whose message is shown above, like every other form here.
        <form onSubmit={handleSave} noValidate className="panel max-w-2xl space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Test coverage (%)" htmlFor="dm-coverage" hint="From 0 to 100. Leave blank to remove it.">
              <TextInput
                id="dm-coverage"
                type="number"
                value={coverage}
                onChange={setCoverage}
                placeholder="e.g. 80"
                disabled={saving}
              />
            </Field>
            <Field label="Last updated" htmlFor="dm-date" hint="The day you measured it. Blank means today.">
              <TextInput id="dm-date" type="date" value={date} onChange={setDate} disabled={saving} />
            </Field>
          </div>
          <button type="submit" disabled={saving} className="adm-btn adm-btn-primary">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
            {saving ? "Saving…" : "Save"}
          </button>
        </form>
      )}
    </div>
  );
}
