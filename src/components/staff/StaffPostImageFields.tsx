"use client";

import type { StaffPostDraft } from "./staff-types";

type ImageFields = Pick<
  StaffPostDraft,
  "image" | "imageAltText" | "imageConsentConfirmed"
>;

type StaffPostImageFieldsProps = ImageFields & {
  onChange: (fields: ImageFields) => void;
};

export function StaffPostImageFields({
  image,
  imageAltText,
  imageConsentConfirmed,
  onChange,
}: StaffPostImageFieldsProps) {
  return (
    <>
      <label className="grid gap-2">
        <span className="font-semibold">Add an image (optional)</span>
        <input
          accept="image/jpeg,image/png,image/webp"
          className="min-h-11 rounded-lg border-2 border-typography-muted p-2"
          onChange={(event) => {
            const selectedImage = event.target.files?.[0] ?? null;
            onChange({
              image: selectedImage,
              imageAltText: selectedImage ? imageAltText : "",
              imageConsentConfirmed: selectedImage
                ? imageConsentConfirmed
                : false,
            });
          }}
          type="file"
        />
      </label>
      {image && (
        <>
          <p className="text-base">
            JPEG, PNG, or WebP; maximum 10 MB. Image metadata is removed on
            upload.
          </p>
          <label className="grid gap-2">
            <span className="font-semibold">
              Describe the image (required for accessibility)
            </span>
            <input
              className="min-h-11 rounded-lg border-2 border-typography-muted px-3"
              maxLength={200}
              onChange={(event) =>
                onChange({
                  image,
                  imageAltText: event.target.value,
                  imageConsentConfirmed,
                })
              }
              required
              value={imageAltText}
            />
          </label>
          <label className="flex min-h-11 items-center gap-3">
            <input
              checked={imageConsentConfirmed}
              onChange={(event) =>
                onChange({
                  image,
                  imageAltText,
                  imageConsentConfirmed: event.target.checked,
                })
              }
              required
              type="checkbox"
            />
            I confirm this image is approved for staff use and any required
            resident photo release is in place.
          </label>
        </>
      )}
    </>
  );
}
