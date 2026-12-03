"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthProvider } from "../components/AuthContext";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Footer from "../components/Footer";
import type { AuthUser } from "../interfaces/auth.interface";
import { getCurrentUser } from "../services/auth.service";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Read the browser-only demo session after hydration.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        router.replace("/login");
        return;
      }
      setUser(currentUser);
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : "Unable to read the demo session.",
      );
    } finally {
      setCheckingSession(false);
    }
  }, [router]);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (checkingSession) {
    return <main className="p-8">Checking your session...</main>;
  }

  if (authError) {
    return (
      <main className="p-8" role="alert">
        {authError}
      </main>
    );
  }

  if (!user) {
    return <main className="p-8">Redirecting to sign in...</main>;
  }

  return (
    <AuthProvider user={user} updateUser={(updatedUser) => setUser(updatedUser)}>
      <div className="flex min-h-screen flex-col md:flex-row">
        <Sidebar user={user} />
        <div className="flex min-w-0 flex-1 flex-col md:ml-60">
          <Header user={user} />
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
          <Footer />
        </div>
      </div>
    </AuthProvider>
  );
}