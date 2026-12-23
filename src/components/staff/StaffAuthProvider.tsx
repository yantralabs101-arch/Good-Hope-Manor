"use client";

import { ClerkProvider } from "@clerk/react";
import type { ReactNode } from "react";

type StaffAuthProviderProps = Readonly<{
  children: ReactNode;
  publishableKey: string;
}>;

export function StaffAuthProvider({
  children,
  publishableKey,
}: StaffAuthProviderProps) {
  return (
    <ClerkProvider publishableKey={publishableKey}>{children}</ClerkProvider>
  );
}
