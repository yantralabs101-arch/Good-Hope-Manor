"use client";

type StaffPostSafetyConfirmationProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export function StaffPostSafetyConfirmation({
  checked,
  onChange,
}: StaffPostSafetyConfirmationProps) {
  return (
    <label className="flex min-h-11 items-center gap-3">
      <input
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        required
        type="checkbox"
      />
      I confirm this post has no resident-specific health or care details.
    </label>
  );
}
