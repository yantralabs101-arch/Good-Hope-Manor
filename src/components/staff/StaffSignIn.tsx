"use client";

import { SignIn } from "@clerk/react";

export function StaffSignIn() {
  return (
    <SignIn
      fallbackRedirectUrl="/staff/"
      forceRedirectUrl="/staff/"
      routing="hash"
    />
  );
}
