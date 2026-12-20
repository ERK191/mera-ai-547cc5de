import { z } from "zod/v4";

// "blocked" is the database's older name for an under-13 account without parental setup; the phone only sees one name.
export const AccountStatus = z.enum(["unconfirmed", "parent_required", "safe", "adult"]);
export type AccountStatusValue = z.infer<typeof AccountStatus>;

export const Account = z.object({
  status: AccountStatus,
  admin: z.boolean(),
  remaining: z.number().int().min(0),
  weeklyLimit: z.number().int().positive(),
  displayName: z.string().nullable(),
});

export const StatusResult = z.object({ status: AccountStatus });
