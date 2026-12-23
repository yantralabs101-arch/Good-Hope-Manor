"use client";

import { useEffect, useRef, useState } from "react";
import { StaffPostEditorActions } from "./StaffPostEditorActions";
import { StaffPostImageFields } from "./StaffPostImageFields";
import { StaffPostSafetyConfirmation } from "./StaffPostSafetyConfirmation";
import {
  DEPARTMENTS,
  type StaffPostDraft,
} from "./staff-types";

type StaffPostEditorProps = {
  departmentKey: string | null;
  isManager: boolean;
  onCancel: () => void;
  onSubmit: (draft: StaffPostDraft) => Promise<void>;
};

export function StaffPostEditor({
  departmentKey,
  isManager,
  onCancel,
  onSubmit,
}: StaffPostEditorProps) {
  const [draft, setDraft] = useState<StaffPostDraft>({
    body: "",
    departmentKey: departmentKey ?? DEPARTMENTS[0].key,
    visibility: "staff",
    image: null,
    imageAltText: "",
    contentPolicyConfirmed: false,
    imageConsentConfirmed: false,
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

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
          : "The post could not be submitted.",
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
        Create a post
      </h3>
      <label className="grid gap-2">
        <span className="font-semibold">Post text (required)</span>
        <textarea
          className="min-h-32 rounded-lg border-2 border-typography-muted px-3 py-2"
          maxLength={2000}
          onChange={(event) =>
            setDraft((current) => ({ ...current, body: event.target.value }))
          }
          required
          value={draft.body}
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
          <span className="font-semibold">Publish audience</span>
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
            <option value="staff">Staff only — this department</option>
            <option value="public">Public — community updates page</option>
          </select>
        </label>
      )}
      <StaffPostImageFields
        image={draft.image}
        imageAltText={draft.imageAltText}
        imageConsentConfirmed={draft.imageConsentConfirmed}
        onChange={(fields) =>
          setDraft((current) => ({ ...current, ...fields }))
        }
      />
      <StaffPostSafetyConfirmation
        checked={draft.contentPolicyConfirmed}
        onChange={(checked) =>
          setDraft((current) => ({
            ...current,
            contentPolicyConfirmed: checked,
          }))
        }
      />
      {error && (
        <p className="text-status-error" ref={errorRef} role="alert" tabIndex={-1}>
          Error: {error}
        </p>
      )}
      <StaffPostEditorActions
        isManager={isManager}
        onCancel={onCancel}
        saving={saving}
        visibility={draft.visibility}
      />
    </form>
  );
}
