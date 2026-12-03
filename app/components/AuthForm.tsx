"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { loginUser, registerUser } from "../services/auth.service";

type AuthFormProps = {
  mode: "login" | "register";
};

type FormMessage = {
  kind: "error" | "info";
  text: string;
};

type FormErrors = Partial<
  Record<"name" | "email" | "password" | "confirmPassword", string>
>;

function validateForm(formData: FormData, isRegister: boolean): FormErrors {
  const errors: FormErrors = {};
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (isRegister && name.length < 2) {
    errors.name = "Enter your name (at least 2 characters).";
  }

  if (!email) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (
    isRegister &&
    (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password))
  ) {
    errors.password =
      "Use at least one uppercase letter, one lowercase letter, and one number.";
  }

  if (isRegister && !confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (isRegister && password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

export default function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === "register";
  const router = useRouter();
  const [message, setMessage] = useState<FormMessage | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    const formData = new FormData(event.currentTarget);
    const formErrors = validateForm(formData, isRegister);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) {
      return;
    }

    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    setSubmitting(true);
    try {
      if (isRegister) {
        await registerUser({
          name: String(formData.get("name") ?? "").trim(),
          email,
          password,
        });
      } else {
        await loginUser({ email, password });
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (authError) {
      setMessage({
        kind: "error",
        text:
          authError instanceof Error
            ? authError.message
            : "Unable to complete authentication.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function clearFieldError(field: keyof FormErrors) {
    setErrors((currentErrors) => {
      const nextErrors = { ...currentErrors };
      delete nextErrors[field];
      return nextErrors;
    });
    setMessage(null);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-7 shadow-lg shadow-slate-200/50 sm:p-10">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-lg font-bold text-white">
            A
          </span>
          <p className="text-xl font-bold tracking-tight text-slate-900">
            Admin Portal
          </p>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          {isRegister ? "Create your account" : "Sign in"}
        </h1>
        <p className="mb-7 mt-2 text-slate-500">
          {isRegister
            ? "Create an administrator account to get started."
            : "Use your administrator account."}
        </p>

        <form
          className="space-y-4"
          method="post"
          noValidate
          onSubmit={handleSubmit}
        >
          {isRegister && (
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-800">
                Full name
              </span>
              <input
                autoComplete="name"
                className="w-full rounded-lg border border-slate-300 px-3 py-3 text-slate-900"
                aria-describedby={errors.name ? "name-error" : undefined}
                aria-invalid={Boolean(errors.name)}
                name="name"
                onChange={() => clearFieldError("name")}
                required
              />
              {errors.name && (
                <span className="mt-1 block text-sm text-red-700" id="name-error">
                  {errors.name}
                </span>
              )}
            </label>
          )}

          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-slate-800">
              Email
            </span>
            <input
              autoComplete="email"
              className="w-full rounded-lg border border-slate-300 px-3 py-3 text-slate-900"
              aria-describedby={errors.email ? "email-error" : undefined}
              aria-invalid={Boolean(errors.email)}
              name="email"
              onChange={() => clearFieldError("email")}
              required
              type="email"
            />
            {errors.email && (
              <span className="mt-1 block text-sm text-red-700" id="email-error">
                {errors.email}
              </span>
            )}
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-slate-800">
              Password
            </span>
            <input
              autoComplete={isRegister ? "new-password" : "current-password"}
              className="w-full rounded-lg border border-slate-300 px-3 py-3 text-slate-900"
              aria-describedby={
                errors.password ? "password-error password-hint" : "password-hint"
              }
              aria-invalid={Boolean(errors.password)}
              minLength={8}
              name="password"
              onChange={() => clearFieldError("password")}
              required
              type="password"
            />
            <span className="mt-1 block text-sm text-gray-500" id="password-hint">
              {isRegister
                ? "At least 8 characters, with uppercase, lowercase, and a number."
                : "At least 8 characters."}
            </span>
            {errors.password && (
              <span className="mt-1 block text-sm text-red-700" id="password-error">
                {errors.password}
              </span>
            )}
          </label>

          {isRegister && (
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-800">
                Confirm password
              </span>
              <input
                autoComplete="new-password"
                className="w-full rounded-lg border border-slate-300 px-3 py-3 text-slate-900"
                aria-describedby={
                  errors.confirmPassword ? "confirm-password-error" : undefined
                }
                aria-invalid={Boolean(errors.confirmPassword)}
                minLength={8}
                name="confirmPassword"
                onChange={() => clearFieldError("confirmPassword")}
                required
                type="password"
              />
              {errors.confirmPassword && (
                <span
                  className="mt-1 block text-sm text-red-700"
                  id="confirm-password-error"
                >
                  {errors.confirmPassword}
                </span>
              )}
            </label>
          )}

          {message && (
            <p
              className={
                message.kind === "error"
                  ? "rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  : "rounded-lg border border-teal-200 bg-teal-50 p-3 text-sm text-teal-800"
              }
              role={message.kind === "error" ? "alert" : "status"}
            >
              {message.text}
            </p>
          )}

          <button
            className="w-full rounded-lg bg-teal-700 px-4 py-3 font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={submitting}
            type="submit"
          >
            {submitting
              ? "Please wait..."
              : isRegister
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <p className="mt-4 text-xs text-slate-500">
          Demo only: account data stays in this browser. Do not use a real password.
        </p>

        <p className="mt-6 text-center text-sm text-slate-600">
          {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
          <Link
            className="font-semibold text-teal-700 hover:text-teal-900 hover:underline"
            href={isRegister ? "/login" : "/register"}
          >
            {isRegister ? "Sign in" : "Register"}
          </Link>
        </p>
      </section>
    </main>
  );
}
