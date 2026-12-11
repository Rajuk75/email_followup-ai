import { USER_ROLE_ADMIN, USER_ROLE_USER } from "../constants/enums.js";

const USER_PERMISSIONS = [
  // Profile
  "GET_USER_BY_ID",
  "UPDATE_USER",
  "CHANGE_PASSWORD",

  // Gmail Connect & Accounts
  "CONNECT_GMAIL",
  "GET_GMAIL_ACCOUNTS",
  "DISCONNECT_GMAIL",

  // Gmail Messages & Reply
  "READ_EMAILS",
  "SYNC_EMAILS",
  "REPLY_EMAIL",
  "CREATE_DRAFT",

  // Follow-ups
  "VIEW_FOLLOWUPS",
  "CREATE_FOLLOWUP",
  "RESOLVE_FOLLOWUP",
  "SNOOZE_FOLLOWUP",

  // Reminders
  "VIEW_REMINDERS",
  "CREATE_REMINDER",
  "COMPLETE_REMINDER",
  "DELETE_REMINDER",

  // AI Assistant
  "USE_AI_ASSISTANT",
];

const ROLES = {
  [USER_ROLE_ADMIN]: [
    ...USER_PERMISSIONS,
    // Admin-only User & System Management
    "CREATE_USER",
    "CREATE_ADMIN",
    "GET_ALL_USERS",
    "DELETE_USER",
    "UPDATE_USER_STATUS",
    "VIEW_SYSTEM_LOGS",
    "MANAGE_APP_CONFIG",
  ],
  [USER_ROLE_USER]: [...USER_PERMISSIONS],
};

export function hasPermission(userRole, permission) {
  return ROLES[userRole]?.includes(permission) || false;
}

export { ROLES };
export default ROLES;
