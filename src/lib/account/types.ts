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

export const DATA_DELETE_FAILED = "Andmete kustutamine ebaõnnestus. Proovi uuesti.";

export function dataDeletedMessage(intakes: number): string {
  return `Kustutatud: ${intakes === 1 ? "1 kirje" : `${intakes} kirjet`}.`;
}

export const ACCOUNT_DELETE_FAILED = "Kontot ei õnnestunud kustutada. Sinu andmed on alles. Proovi uuesti.";

// The login page's notice after deleting the account (src/lib/auth/notices.ts):
// /login?account=deleted.
export const ACCOUNT_PARAM = "account";
export const ACCOUNT_DELETED = "deleted";
