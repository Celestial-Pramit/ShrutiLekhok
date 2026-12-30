"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

/**
 * Lets the landing page render full-width 100% sections with seamless .cw-frame
 * side rails (eliminating w-screen scrollbar overflow), while keeping standard
 * .cw-frame padding on all internal routes.
 */
export function MainContainer({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  if (isHome) {
    return (
      <main id="main-content" className="min-h-[calc(100vh-220px)] w-full">
        {children}
      </main>
    );
  }

  return (
    <main id="main-content" className="min-h-[calc(100vh-220px)] w-full">
      <div className="cw-frame px-4 py-8 sm:px-6 sm:py-10">{children}</div>
    </main>
  );
}
