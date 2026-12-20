// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface ConfirmBirthDateInput {
  birthDate: string;
}
export interface ConfirmBirthDateOutput {
  status: "unconfirmed" | "parent_required" | "safe" | "adult" | "__unknown__";
}
export function confirmBirthDate(input: ConfirmBirthDateInput): Promise<ConfirmBirthDateOutput> {
  return api.post<ConfirmBirthDateOutput>(`/api/public/birth-date`, input).then((data) => _knownEnums(data, {"props":{"status":{"enum":["unconfirmed","parent_required","safe","adult"]}}}) as ConfirmBirthDateOutput);
}

export interface DeleteAccountOutput {
  deleted: true | "__unknown__";
}
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/account`).then((data) => _knownEnums(data, {"props":{"deleted":{"enum":[true]}}}) as DeleteAccountOutput);
}

export interface GetAccountOutput {
  status: "unconfirmed" | "parent_required" | "safe" | "adult" | "__unknown__";
  admin: boolean;
  remaining: number;
  weeklyLimit: number;
  displayName: string | null;
}
export function getAccount(): Promise<GetAccountOutput> {
  return api.get<GetAccountOutput>(`/api/public/account`).then((data) => _knownEnums(data, {"props":{"status":{"enum":["unconfirmed","parent_required","safe","adult"]}}}) as GetAccountOutput);
}

export interface SendMessageInput {
  /**
   * @minItems 1
   * @maxItems 40
   */
  messages: {
    role: "user" | "assistant";
    text: string;
  }[];
  mode: "assistant" | "roleplay";
}
export interface SendMessageOutput {
  reply: string;
  remaining: number;
}
export function sendMessage(input: SendMessageInput): Promise<SendMessageOutput> {
  return api.post<SendMessageOutput>(`/api/public/messages`, input);
}

export interface SetParentalControlsInput {
  parentEmail: string;
  parentApproved: true;
}
export interface SetParentalControlsOutput {
  status: "unconfirmed" | "parent_required" | "safe" | "adult" | "__unknown__";
}
export function setParentalControls(input: SetParentalControlsInput): Promise<SetParentalControlsOutput> {
  return api.post<SetParentalControlsOutput>(`/api/public/parental-controls`, input).then((data) => _knownEnums(data, {"props":{"status":{"enum":["unconfirmed","parent_required","safe","adult"]}}}) as SetParentalControlsOutput);
}
