import type { Metadata } from "next";
import { StaffPortalPreview } from "@/components/staff/StaffPortalPreview";

export const metadata: Metadata = {
  title: "Staff portal preview",
  description: "A sample-only preview of the proposed staff portal.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StaffPreviewPage() {
  return <StaffPortalPreview />;
}
