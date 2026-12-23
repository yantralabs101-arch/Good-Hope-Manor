"use client";

import { useState } from "react";
import { DEPARTMENTS } from "./staff-types";

export type FileDraft = {
  file: File | null;
  title: string;
  description: string;
  departmentKey: string;
  visibility: "staff" | "public";
  imageConsentConfirmed: boolean;
  contentPolicyConfirmed: boolean;
};

type FileEditorProps = {
  departmentKey: string | null;
  isManager: boolean;
  onCancel: () => void;
  onSubmit: (draft: FileDraft) => Promise<void>;
};

export function FileEditor({
  departmentKey,
  isManager,
  onCancel,
  onSubmit,
}: FileEditorProps) {
  const [draft, setDraft] = useState<FileDraft>({
    file: null,
    title: "",
    description: "",
    departmentKey: departmentKey ?? DEPARTMENTS[0].key,
    visibility: "staff",
    imageConsentConfirmed: false,
    contentPolicyConfirmed: false,
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSubmit(draft);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "The file could not be uploaded.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="grid gap-4 rounded-xl border-2 border-brand-secondary bg-neutral-surface p-5"
      onSubmit={submit}
    >
      <h3 className="font-heading text-2xl text-brand-primary">
        Add a document or image
      </h3>
      <p className="text-base">
        PDF, JPEG, PNG, or WebP. Maximum file size: 10 MB. Image metadata is
        removed during upload.
      </p>
      <label className="grid gap-2">
        <span className="font-semibold">Title (required)</span>
        <input
          className="min-h-11 rounded-lg border-2 border-typography-muted px-3"
          maxLength={120}
          onChange={(event) =>
            setDraft((current) => ({ ...current, title: event.target.value }))
          }
          required
          value={draft.title}
        />
      </label>
      <label className="grid gap-2">
        <span className="font-semibold">Description</span>
        <textarea
          className="min-h-24 rounded-lg border-2 border-typography-muted px-3 py-2"
          maxLength={1000}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              description: event.target.value,
            }))
          }
          value={draft.description}
        />
      </label>
      <label className="grid gap-2">
        <span className="font-semibold">Department</span>
        <select
          className="min-h-11 rounded-lg border-2 border-typography-muted px-3"
          disabled={!isManager}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              departmentKey: event.target.value,
            }))
          }
          value={draft.departmentKey}
        >
          {DEPARTMENTS.filter(
            (department) => isManager || department.key === departmentKey,
          ).map((department) => (
            <option key={department.key} value={department.key}>
              {department.label}
            </option>
          ))}
        </select>
      </label>
      {isManager && (
        <label className="grid gap-2">
          <span className="font-semibold">Visibility</span>
          <select
            className="min-h-11 rounded-lg border-2 border-typography-muted px-3"
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                visibility: event.target.value as "staff" | "public",
              }))
            }
            value={draft.visibility}
          >
            <option value="staff">Staff only</option>
            <option value="public">Approve for public access</option>
          </select>
        </label>
      )}
      <label className="grid gap-2">
        <span className="font-semibold">Choose file (required)</span>
        <input
          accept="application/pdf,image/jpeg,image/png,image/webp"
          className="min-h-11 rounded-lg border-2 border-typography-muted p-2"
          onChange={(event) =>
            setDraft((current) => {
              const file = event.target.files?.[0] ?? null;
              return {
                ...current,
                file,
                imageConsentConfirmed: file?.type.startsWith("image/")
                  ? current.imageConsentConfirmed
                  : false,
              };
            })
          }
          required
          type="file"
        />
      </label>
      <label className="flex min-h-11 items-center gap-3">
        <input
          checked={draft.contentPolicyConfirmed}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              contentPolicyConfirmed: event.target.checked,
            }))
          }
          required
          type="checkbox"
        />
        I confirm this file has no resident-specific health or care details.
      </label>
      {draft.file?.type.startsWith("image/") && (
        <label className="flex min-h-11 items-center gap-3">
          <input
            checked={draft.imageConsentConfirmed}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                imageConsentConfirmed: event.target.checked,
              }))
            }
            required
            type="checkbox"
          />
          I confirm this image is approved for staff use and any required
          resident photo release is in place.
        </label>
      )}
      {error && (
        <p className="text-status-error" role="alert">
          Error: {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          className="min-h-11 rounded-lg bg-brand-primary px-5 font-semibold text-neutral-surface"
          disabled={saving}
          type="submit"
        >
          {saving ? "Uploading…" : "Upload file"}
        </button>
        <button
          className="min-h-11 rounded-lg border-2 border-brand-secondary px-5 font-semibold"
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
