"use client";

import { useState } from "react";
import type { StaffFile } from "./staff-types";

type StaffPreviewFilesProps = {
  departmentKey: string | null;
  files: StaffFile[];
  isManager: boolean;
  onAdd: (file: StaffFile) => void;
};

const departments = [
  ["activities", "Activities"],
  ["kitchen", "Kitchen"],
  ["housekeeping", "Housekeeping"],
  ["admin", "Administration"],
  ["medical", "Medical"],
  ["personal_care", "Personal care"],
] as const;

export function StaffPreviewFiles({
  departmentKey,
  files,
  isManager,
  onAdd,
}: StaffPreviewFilesProps) {
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState(
    departmentKey ?? "activities",
  );
  const [file, setFile] = useState<File | null>(null);

  function addFile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;
    const selected = departments.find(([key]) => key === department);
    onAdd({
      id: `preview-${Date.now()}`,
      title: `Example: ${title}`,
      description: "Selected locally for this preview only; not uploaded.",
      departmentKey: department,
      departmentLabel: selected?.[1] ?? "Activities",
      fileName: file.name,
      contentType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      visibility: "staff",
      status: "draft",
      createdBy: "preview",
      createdAt: new Date().toISOString(),
    });
    setTitle("");
    setFile(null);
    event.currentTarget.reset();
  }

  return (
    <section aria-labelledby="preview-files-heading" className="mt-8">
      <h2
        className="font-heading text-3xl text-brand-primary"
        id="preview-files-heading"
      >
        Documents and images
      </h2>
      <p className="mt-2">
        {isManager
          ? "Owner/manager view: files across all departments."
          : "Team view: files for your assigned department only."}
      </p>
      <form className="mt-5 grid gap-3 rounded-xl bg-neutral-surface p-5" onSubmit={addFile}>
        <h3 className="font-heading text-2xl">Try selecting a sample file</h3>
        <p className="text-base">
          Preview only: the file stays in your browser and is not uploaded.
        </p>
        <label className="grid gap-2">
          <span>File title</span>
          <input
            className="min-h-11 rounded-lg border-2 border-typography-muted px-3"
            onChange={(event) => setTitle(event.target.value)}
            required
            value={title}
          />
        </label>
        {isManager && (
          <label className="grid gap-2">
            <span>Department</span>
            <select
              className="min-h-11 rounded-lg border-2 border-typography-muted px-3"
              onChange={(event) => setDepartment(event.target.value)}
              value={department}
            >
              {departments.map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </label>
        )}
        <label className="grid gap-2">
          <span>PDF or image file</span>
          <input
            accept="application/pdf,image/jpeg,image/png,image/webp"
            className="min-h-11 rounded-lg border-2 border-typography-muted p-2"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            required
            type="file"
          />
        </label>
        <button className="min-h-11 justify-self-start rounded-lg bg-brand-primary px-5 font-semibold text-neutral-surface" type="submit">
          Add preview file
        </button>
      </form>
      <ul className="mt-5 grid gap-4">
        {files
          .filter((item) => isManager || item.departmentKey === departmentKey)
          .map((item) => (
            <li className="rounded-xl border-2 border-brand-secondary bg-neutral-surface p-5" key={item.id}>
              <h3 className="font-heading text-2xl text-brand-primary">{item.title}</h3>
              <p className="mt-2">{item.fileName}</p>
              <p className="mt-2">{item.departmentLabel} · Example data</p>
              <p className="mt-2">{item.description}</p>
            </li>
          ))}
      </ul>
    </section>
  );
}
