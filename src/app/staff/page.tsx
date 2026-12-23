import type { Metadata } from "next";
import { StaffDashboard } from "@/components/staff/StaffDashboard";

export const metadata: Metadata = {
  title: "Staff workspace",
  description: "Private staff workspace for Good Hope Manor.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StaffHomePage() {
  return <StaffDashboard />;
}
