"use client";

import Image from "next/image";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useAuthContext } from "./AuthContext";
import {
  changeCurrentPassword,
  updateCurrentUser,
} from "../services/auth.service";

type FormMessage = {
  kind: "error" | "success";
  text: string;
};

const MAX_PHOTO_SIZE = 1024 * 1024;
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

function isStrongPassword(password: string): boolean {
  return (
    password.length >= 8 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password)
  );
}

export default function ProfileForm() {
  const { user, updateUser } = useAuthContext();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [newAvatar, setNewAvatar] = useState<string | null>(null);
  const [readingPhoto, setReadingPhoto] = useState(false);
  const [profileMessage, setProfileMessage] = useState<FormMessage | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState<FormMessage | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    setProfileMessage(null);
    setNewAvatar(null);
    if (!file) {
      return;
    }

    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setProfileMessage({
        kind: "error",
        text: "Choose a JPG, PNG, or WebP image.",
      });
      event.currentTarget.value = "";
      return;
    }

    if (file.size > MAX_PHOTO_SIZE) {
      setProfileMessage({
        kind: "error",
        text: "Profile photos must be 1 MB or smaller.",
      });
      event.currentTarget.value = "";
      return;
    }

    const reader = new FileReader();
    setReadingPhoto(true);
    reader.onload = () => {
      setReadingPhoto(false);
      if (typeof reader.result !== "string") {
        setProfileMessage({
          kind: "error",
          text: "The selected photo could not be read.",
        });
        return;
      }
      setNewAvatar(reader.result);
    };
    reader.onerror = () => {
      setReadingPhoto(false);
      setProfileMessage({
        kind: "error",
        text: "The selected photo could not be read.",
      });
    };
    reader.readAsDataURL(file);
  }

  function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileMessage(null);
    setSavingProfile(true);
    try {
      const updatedUser = updateCurrentUser({
        name,
        email,
        ...(newAvatar ? { avatar: newAvatar } : {}),
      });
      updateUser(updatedUser);
      setNewAvatar(null);
      setProfileMessage({ kind: "success", text: "Profile updated." });
    } catch (error) {
      setProfileMessage({
        kind: "error",
        text: error instanceof Error ? error.message : "Unable to update profile.",
      });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordMessage(null);

    if (!isStrongPassword(newPassword)) {
      setPasswordMessage({
        kind: "error",
        text: "Use 8+ characters with uppercase, lowercase, and a number.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        kind: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    setSavingPassword(true);
    try {
      await changeCurrentPassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage({ kind: "success", text: "Password updated." });
    } catch (error) {
      setPasswordMessage({
        kind: "error",
        text: error instanceof Error ? error.message : "Unable to update password.",
      });
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Profile settings</h2>
        <p className="mt-1 text-sm text-slate-500">
          Update your profile details and account password.
        </p>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6">
        <h3 className="mb-5 text-lg font-semibold text-slate-900">Profile information</h3>
        <form className="space-y-4" onSubmit={handleProfileSubmit}>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">User ID</span>
            <input
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-600"
              readOnly
              value={user.id}
            />
            <span className="mt-1 block text-xs text-gray-500">
              ID stays fixed so the account and session remain linked.
            </span>
          </label>

          <div className="flex items-center gap-4">
            <Image
              alt={`${user.name}'s profile`}
              className="h-16 w-16 rounded-full object-cover"
              height={64}
              src={newAvatar ?? user.avatar}
              unoptimized
              width={64}
            />
            <label className="block flex-1">
              <span className="mb-1 block text-sm font-medium">Profile photo</span>
              <input
                accept="image/jpeg,image/png,image/webp"
                className="block w-full text-sm"
                onChange={handlePhotoChange}
                type="file"
              />
              <span className="mt-1 block text-xs text-gray-500">
                JPG, PNG, or WebP; maximum 1 MB.
              </span>
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-sm font-medium">Full name</span>
            <input
              autoComplete="name"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
              minLength={2}
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium">Email</span>
            <input
              autoComplete="email"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>

          {profileMessage && (
            <p
              className={
                profileMessage.kind === "error"
                  ? "rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                      : "rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
              }
              role={profileMessage.kind === "error" ? "alert" : "status"}
            >
              {profileMessage.text}
            </p>
          )}

          <button
            className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
            disabled={savingProfile || readingPhoto}
            type="submit"
          >
            {readingPhoto
              ? "Reading photo..."
              : savingProfile
                ? "Saving..."
                : "Save profile"}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6">
        <h3 className="mb-5 text-lg font-semibold text-slate-900">Change password</h3>
        <form className="space-y-4" onSubmit={handlePasswordSubmit}>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Current password</span>
            <input
              autoComplete="current-password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
              type="password"
              value={currentPassword}
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium">New password</span>
            <input
              autoComplete="new-password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
              minLength={8}
              onChange={(event) => setNewPassword(event.target.value)}
              required
              type="password"
              value={newPassword}
            />
            <span className="mt-1 block text-xs text-gray-500">
              At least 8 characters, including uppercase, lowercase, and a number.
            </span>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium">Confirm new password</span>
            <input
              autoComplete="new-password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
              minLength={8}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              type="password"
              value={confirmPassword}
            />
          </label>

          {passwordMessage && (
            <p
              className={
                passwordMessage.kind === "error"
                  ? "rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                      : "rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
              }
              role={passwordMessage.kind === "error" ? "alert" : "status"}
            >
              {passwordMessage.text}
            </p>
          )}

          <button
            className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
            disabled={savingPassword}
            type="submit"
          >
            {savingPassword ? "Updating..." : "Update password"}
          </button>
        </form>
      </section>
    </div>
  );
}
