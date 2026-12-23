"use client";

type StaffPostEditorActionsProps = {
  isManager: boolean;
  onCancel: () => void;
  saving: boolean;
  visibility: "staff" | "public";
};

export function StaffPostEditorActions({
  isManager,
  onCancel,
  saving,
  visibility,
}: StaffPostEditorActionsProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        className="min-h-11 rounded-lg bg-brand-primary px-5 font-semibold text-neutral-surface"
        disabled={saving}
        type="submit"
      >
        {saving
          ? "Saving…"
          : isManager
            ? visibility === "public"
              ? "Publish to community page"
              : "Publish for staff"
            : "Submit for manager review"}
      </button>
      <button
        className="min-h-11 rounded-lg border-2 border-brand-secondary px-5 font-semibold"
        onClick={onCancel}
        type="button"
      >
        Cancel
      </button>
    </div>
  );
}
