"use client";

import { useCallback, useEffect, useState } from "react";
import { FileEditor, type FileDraft } from "./FileEditor";
import { staffApiRequest, type GetStaffToken } from "./staff-api";
import { StaffFileCard } from "./StaffFileCard";
import {
  isStaffFile,
  type StaffFile,
  type StaffMembership,
} from "./staff-types";

type StaffFilesProps = {
  getToken: GetStaffToken;
  membership: StaffMembership;
};

function isFileList(value: unknown): value is { files: StaffFile[] } {
  return (
    typeof value === "object" &&
    value !== null &&
    "files" in value &&
    Array.isArray(value.files) &&
    value.files.every(isStaffFile)
  );
}

export function StaffFiles({ getToken, membership }: StaffFilesProps) {
  const [files, setFiles] = useState<StaffFile[]>([]);
  const [showEditor, setShowEditor] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const isManager = membership.role === "owner" || membership.role === "manager";

  const loadFiles = useCallback(async () => {
    try {
      const response = await staffApiRequest(getToken, "/api/staff/files");
      const result: unknown = await response.json();
      if (!isFileList(result)) {
        throw new Error("The file service returned invalid data.");
      }
      setError("");
      setFiles(result.files);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Files could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    void Promise.resolve().then(loadFiles);
  }, [loadFiles]);

  async function uploadFile(draft: FileDraft) {
    if (!draft.file) throw new Error("Choose a file to upload.");
    const form = new FormData();
    form.set("file", draft.file);
    form.set("title", draft.title);
    form.set("description", draft.description);
    form.set("departmentKey", draft.departmentKey);
    form.set("visibility", draft.visibility);
    form.set(
      "imageConsentConfirmed",
      String(draft.imageConsentConfirmed),
    );
    form.set(
      "contentPolicyConfirmed",
      String(draft.contentPolicyConfirmed),
    );
    await staffApiRequest(getToken, "/api/staff/files", {
      method: "POST",
      body: form,
    });
    setShowEditor(false);
    await loadFiles();
  }

  async function updateVisibility(
    file: StaffFile,
    visibility: "staff" | "public",
  ) {
    try {
      await staffApiRequest(
        getToken,
        `/api/staff/files/${encodeURIComponent(file.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: file.title,
            description: file.description,
            visibility,
          }),
        },
      );
      await loadFiles();
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "File visibility could not be updated.",
      );
    }
  }

  async function archiveFile(file: StaffFile) {
    if (!window.confirm(`Archive “${file.title}”?`)) return;
    try {
      await staffApiRequest(
        getToken,
        `/api/staff/files/${encodeURIComponent(file.id)}`,
        { method: "DELETE" },
      );
      await loadFiles();
    } catch (archiveError) {
      setError(
        archiveError instanceof Error
          ? archiveError.message
          : "The file could not be archived.",
      );
    }
  }

  return (
    <section aria-labelledby="files-heading" className="mt-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2
            className="font-heading text-3xl text-brand-primary"
            id="files-heading"
          >
            Documents and images
          </h2>
          <p className="mt-2">
            {isManager
              ? "You can see files across all departments."
              : `Showing files for ${membership.departmentLabel ?? "your department"}.`}
          </p>
        </div>
        {membership.permissions.includes("file:upload") && (
          <button
            className="min-h-11 rounded-lg bg-brand-primary px-5 font-semibold text-neutral-surface"
            onClick={() => setShowEditor(true)}
            type="button"
          >
            Upload document or image
          </button>
        )}
      </div>
      <p className="mt-4 rounded-lg bg-brand-secondary-tint p-4">
        Do not upload resident-specific health or care details. General group
        information may be shared without identifying any resident.
      </p>
      {showEditor && (
        <div className="mt-6">
          <FileEditor
            departmentKey={membership.departmentKey}
            isManager={isManager}
            onCancel={() => setShowEditor(false)}
            onSubmit={uploadFile}
          />
        </div>
      )}
      {error && (
        <p className="mt-5 text-status-error" role="alert">
          Error: {error}
        </p>
      )}
      {loading ? (
        <p className="mt-6" role="status">Loading files…</p>
      ) : files.length ? (
        <ul className="mt-6 grid gap-4">
          {files.map((file) => (
            <StaffFileCard
              canManage={isManager}
              file={file}
              getToken={getToken}
              key={file.id}
              onArchive={archiveFile}
              onVisibilityChange={updateVisibility}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-xl bg-brand-secondary-tint p-5">
          There are no files in your view yet.
        </p>
      )}
    </section>
  );
}
