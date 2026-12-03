import type {
  AuthUser,
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from "../interfaces/auth.interface";

const USERS_KEY = "product-management.demo-users.v1";
const SESSION_KEY = "product-management.demo-session.v1";
const PBKDF2_ITERATIONS = 100_000;

interface StoredAccount extends AuthUser {
  passwordSalt: string;
  passwordHash: string;
}

function getStorage(): Storage {
  if (typeof window === "undefined") {
    throw new Error("Demo authentication is only available in the browser.");
  }
  return window.localStorage;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStoredAccount(value: unknown): value is StoredAccount {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.email === "string" &&
    typeof value.avatar === "string" &&
    typeof value.passwordSalt === "string" &&
    typeof value.passwordHash === "string"
  );
}

function readAccounts(): StoredAccount[] {
  const serializedAccounts = getStorage().getItem(USERS_KEY);
  if (serializedAccounts === null) {
    return [];
  }

  let parsedAccounts: unknown;
  try {
    parsedAccounts = JSON.parse(serializedAccounts);
  } catch {
    throw new Error("Saved demo accounts are unreadable. Clear this site's browser data.");
  }

  if (!Array.isArray(parsedAccounts) || !parsedAccounts.every(isStoredAccount)) {
    throw new Error("Saved demo accounts have an invalid format.");
  }

  return parsedAccounts;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string): Uint8Array {
  if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) {
    throw new Error("Saved password data has an invalid format.");
  }

  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

async function hashPassword(password: string, salt: Uint8Array): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Secure browser crypto is unavailable. Use localhost or HTTPS.");
  }

  const saltBuffer = new ArrayBuffer(salt.byteLength);
  new Uint8Array(saltBuffer).set(salt);
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const hash = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    key,
    256,
  );

  return bytesToHex(new Uint8Array(hash));
}

function toPublicUser(account: StoredAccount): AuthUser {
  const { id, name, email, avatar } = account;
  return { id, name, email, avatar };
}

function getSessionAccount(accounts: StoredAccount[]) {
  const sessionId = getStorage().getItem(SESSION_KEY);
  if (!sessionId) {
    throw new Error("You must be signed in to update your account.");
  }

  const index = accounts.findIndex((account) => account.id === sessionId);
  if (index === -1) {
    throw new Error("Demo session is invalid. Sign in again.");
  }

  return { account: accounts[index], index };
}

function isStrongPassword(password: string): boolean {
  return (
    password.length >= 8 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password)
  );
}

function validateAvatarDataUrl(avatar: string): void {
  const match = /^data:image\/(?:png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(
    avatar,
  );
  if (!match) {
    throw new Error("Choose a PNG, JPEG, or WebP image.");
  }

  const base64 = match[1];
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  const decodedSize = Math.floor((base64.length * 3) / 4) - padding;
  if (decodedSize > 1024 * 1024) {
    throw new Error("Profile photos must be 1 MB or smaller.");
  }
}

function createAvatarUrl(name: string, email: string): string {
  const nameSeed = name.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const seed = nameSeed || email.split("@")[0] || "user";
  return `https://dummyjson.com/icon/${encodeURIComponent(seed)}/128`;
}

export async function registerUser(input: RegisterInput): Promise<AuthUser> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid name, email, and password.");
  }
  if (!isStrongPassword(input.password)) {
    throw new Error(
      "Password must be 8+ characters and include uppercase, lowercase, and a number.",
    );
  }

  const accounts = readAccounts();
  if (accounts.some((account) => account.email === email)) {
    throw new Error("An account with this email is already registered in this browser.");
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const passwordSalt = bytesToHex(salt);
  const passwordHash = await hashPassword(input.password, salt);
  const account: StoredAccount = {
    id: crypto.randomUUID(),
    name,
    email,
    avatar: createAvatarUrl(name, email),
    passwordSalt,
    passwordHash,
  };

  getStorage().setItem(USERS_KEY, JSON.stringify([...accounts, account]));
  getStorage().setItem(SESSION_KEY, account.id);
  return toPublicUser(account);
}

export async function loginUser(input: LoginInput): Promise<AuthUser> {
  const email = input.email.trim().toLowerCase();
  const account = readAccounts().find((savedAccount) => savedAccount.email === email);
  if (!account) {
    throw new Error("Invalid email or password.");
  }

  const suppliedHash = await hashPassword(
    input.password,
    hexToBytes(account.passwordSalt),
  );
  if (suppliedHash !== account.passwordHash) {
    throw new Error("Invalid email or password.");
  }

  getStorage().setItem(SESSION_KEY, account.id);
  return toPublicUser(account);
}

export function getCurrentUser(): AuthUser | null {
  const sessionId = getStorage().getItem(SESSION_KEY);
  if (!sessionId) {
    return null;
  }

  const account = readAccounts().find((savedAccount) => savedAccount.id === sessionId);
  if (!account) {
    throw new Error("Demo session is invalid. Sign in again.");
  }

  return toPublicUser(account);
}

export function updateCurrentUser(
  input: UpdateProfileInput,
): AuthUser {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid name and email address.");
  }
  if (input.avatar !== undefined) {
    validateAvatarDataUrl(input.avatar);
  }

  const accounts = readAccounts();
  const { account, index } = getSessionAccount(accounts);
  if (
    accounts.some(
      (savedAccount) => savedAccount.id !== account.id && savedAccount.email === email,
    )
  ) {
    throw new Error("That email is already used by another account in this browser.");
  }

  const updatedAccount: StoredAccount = {
    ...account,
    name,
    email,
    avatar: input.avatar ?? account.avatar,
  };
  accounts[index] = updatedAccount;
  getStorage().setItem(USERS_KEY, JSON.stringify(accounts));
  return toPublicUser(updatedAccount);
}

export async function changeCurrentPassword(
  input: ChangePasswordInput,
): Promise<void> {
  if (!isStrongPassword(input.newPassword)) {
    throw new Error(
      "New password must be 8+ characters and include uppercase, lowercase, and a number.",
    );
  }

  const accounts = readAccounts();
  const { account, index } = getSessionAccount(accounts);
  const currentHash = await hashPassword(
    input.currentPassword,
    hexToBytes(account.passwordSalt),
  );
  if (currentHash !== account.passwordHash) {
    throw new Error("Current password is incorrect.");
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  accounts[index] = {
    ...account,
    passwordSalt: bytesToHex(salt),
    passwordHash: await hashPassword(input.newPassword, salt),
  };
  getStorage().setItem(USERS_KEY, JSON.stringify(accounts));
}

export function logoutUser(): void {
  getStorage().removeItem(SESSION_KEY);
}
