import type { Metadata } from "next";
import Link from "next/link";
import { StaffAuthProvider } from "@/components/staff/StaffAuthProvider";

export const metadata: Metadata = {
  title: {
    default: "Staff portal",
    template: "%s | Staff portal",
  },
  robots: {
    index: false,
    follow: false,
  },
};

type StaffLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

function SetupMessage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="font-heading text-4xl text-brand-primary">
        Staff sign-in is not set up yet
      </h1>
      <p className="mt-5">
        The team must configure the approved Clerk instance before staff can
        sign in. No account or password is stored by this website.
      </p>
      <p className="mt-5">
        <Link
          className="font-semibold text-brand-secondary underline"
          href="/staff-preview/"
        >
          View the sample portal preview (not a real login)
        </Link>
      </p>
    </section>
  );
}

export default function StaffLayout({ children }: StaffLayoutProps) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  return publishableKey ? (
    <StaffAuthProvider publishableKey={publishableKey}>
      {children}
    </StaffAuthProvider>
  ) : (
    <SetupMessage />
  );
}
