// Contract between the account section of the settings page and the
// Server Actions in src/app/account/actions.ts. Same style as the other
// actions: success carries the data, failure an Estonian message that the
// UI shows as it is.

export type Account = {
  // The address the user signs in with.
  email: string | null;
};

export type GetAccountResult = { ok: true; account: Account } | { ok: false; message: string };

export const ACCOUNT_NOT_SIGNED_IN = "Logi sisse, et oma kontot näha.";
