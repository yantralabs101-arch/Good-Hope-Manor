import type { Metadata } from "next";
import { StaffSignIn } from "@/components/staff/StaffSignIn";

export const metadata: Metadata = {
  title: "Staff sign-in",
  description: "Sign in to the Good Hope Manor staff portal.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StaffLoginPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="font-heading text-4xl text-brand-primary">
        Staff sign-in
      </h1>
      <p className="mt-4">
        This area is for individually invited Good Hope Manor team members.
      </p>
      <div className="mt-8">
        <StaffSignIn />
      </div>
    </section>
  );
}
