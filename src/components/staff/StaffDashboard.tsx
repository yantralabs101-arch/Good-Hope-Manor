"use client";

import { useAuth, useClerk, useUser } from "@clerk/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { staffApiRequest, StaffApiError } from "./staff-api";
import { isStaffMembership, type StaffMembership } from "./staff-types";
import { StaffWorkspace } from "./StaffWorkspace";

type LoadState =
  | { status: "loading" }
  | { status: "ready"; membership: StaffMembership }
  | { status: "denied"; message: string }
  | { status: "error"; message: string };

export function StaffDashboard() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const [loadState, setLoadState] = useState<LoadState>({
    status: "loading",
  });

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      router.replace("/staff/login/");
      return;
    }

    const controller = new AbortController();
    void staffApiRequest(getToken, "/api/staff/me", {
      signal: controller.signal,
    })
      .then(async (response) => {
        const result: unknown = await response.json();
        if (!isStaffMembership(result)) {
          throw new Error("The staff service returned an invalid access response.");
        }
        setLoadState({ status: "ready", membership: result });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        if (error instanceof StaffApiError && error.status === 403) {
          setLoadState({
            status: "denied",
            message: error.message,
          });
          return;
        }
        setLoadState({
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "The staff service could not be reached. Please try again.",
        });
      });

    return () => controller.abort();
  }, [getToken, isLoaded, isSignedIn, router]);

  async function handleSignOut() {
    await signOut();
    router.replace("/staff/login/");
  }

  if (!isLoaded || !isSignedIn || loadState.status === "loading") {
    return (
      <section
        aria-live="polite"
        className="mx-auto w-full max-w-5xl px-4 py-12"
        role="status"
      >
        <h1 className="font-heading text-4xl text-brand-primary">
          Checking staff access
        </h1>
        <p className="mt-4">Please wait while we confirm your account.</p>
      </section>
    );
  }

  if (loadState.status === "denied" || loadState.status === "error") {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-12">
        <h1 className="font-heading text-4xl text-brand-primary">
          Staff access unavailable
        </h1>
        <p aria-live="assertive" className="mt-4" role="alert">
          {loadState.message}
        </p>
        <button
          className="mt-6 min-h-11 rounded-lg border-2 border-brand-secondary px-5 font-semibold"
          onClick={handleSignOut}
          type="button"
        >
          Sign out
        </button>
      </section>
    );
  }

  return (
    <StaffWorkspace
      firstName={user?.firstName ?? null}
      getToken={getToken}
      membership={loadState.membership}
      onSignOut={handleSignOut}
      userId={user?.id ?? ""}
    />
  );
}
