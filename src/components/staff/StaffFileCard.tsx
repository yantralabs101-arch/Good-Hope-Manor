"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { staffApiRequest, type GetStaffToken } from "./staff-api";
import type { StaffFile } from "./staff-types";

type StaffFileCardProps = {
  canManage: boolean;
  file: StaffFile;
  getToken: GetStaffToken;
  onArchive: (file: StaffFile) => void;
  onVisibilityChange: (file: StaffFile, visibility: "staff" | "public") => void;
};

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function StaffFileCard({
  canManage,
  file,
  getToken,
  onArchive,
  onVisibilityChange,
}: StaffFileCardProps) {
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const isImage = file.contentType.startsWith("image/");

  useEffect(() => {
    if (!isImage) return;
    let objectUrl = "";
    let cancelled = false;
    void staffApiRequest(
      getToken,
      `/api/staff/files/${encodeURIComponent(file.id)}/download`,
    )
      .then((response) => response.blob())
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
      })
      .catch(() => setPreviewUrl(""));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file.id, getToken, isImage]);

  async function download() {
    setError("");
    try {
      const response = await staffApiRequest(
        getToken,
        `/api/staff/files/${encodeURIComponent(file.id)}/download`,
      );
      const objectUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = file.fileName;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (downloadError) {
      setError(
        downloadError instanceof Error
          ? downloadError.message
          : "The file could not be downloaded.",
      );
    }
  }

  return (
    <li className="rounded-xl border-2 border-brand-secondary bg-neutral-surface p-5">
      {previewUrl && (
        <Image
          alt={`Preview of ${file.title}`}
          className="mb-4 max-h-64 max-w-full rounded-lg object-contain"
          height={256}
          src={previewUrl}
          unoptimized
          width={512}
        />
      )}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-heading text-2xl text-brand-primary">
            {file.title}
          </h3>
          <p className="mt-2">{file.fileName}</p>
          <p className="mt-2 text-base">
            {file.departmentLabel} · {formatBytes(file.sizeBytes)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-base font-semibold">
          <span className="rounded-lg bg-brand-secondary-tint px-3 py-1">
            {file.status === "published" ? "Published" : "Draft"}
          </span>
          <span className="rounded-lg bg-brand-accent-tint px-3 py-1">
            {file.visibility === "public" ? "Public" : "Staff only"}
          </span>
        </div>
      </div>
      {file.description && <p className="mt-4">{file.description}</p>}
      {error && (
        <p className="mt-4 text-status-error" role="alert">
          Error: {error}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          className="min-h-11 rounded-lg border-2 border-brand-secondary px-4 font-semibold"
          onClick={() => void download()}
          type="button"
        >
          Download file
        </button>
        {file.visibility === "public" &&
          file.status === "published" &&
          file.contentType !== "application/pdf" && (
            <a
              className="inline-flex min-h-11 items-center rounded-lg border-2 border-brand-secondary px-4 font-semibold"
              href={`/api/public/files/${encodeURIComponent(file.id)}`}
              rel="noopener noreferrer"
              target="_blank"
            >
              Open public image
            </a>
          )}
        {canManage && file.contentType !== "application/pdf" && (
          <button
            className="min-h-11 rounded-lg border-2 border-brand-secondary px-4 font-semibold"
            onClick={() =>
              onVisibilityChange(
                file,
                file.visibility === "public" ? "staff" : "public",
              )
            }
            type="button"
          >
            {file.visibility === "public" ? "Make staff-only" : "Approve public"}
          </button>
        )}
        {canManage && (
          <button
            className="min-h-11 rounded-lg border-2 border-brand-secondary px-4 font-semibold"
            onClick={() => onArchive(file)}
            type="button"
          >
            Archive
          </button>
        )}
      </div>
    </li>
  );
}
