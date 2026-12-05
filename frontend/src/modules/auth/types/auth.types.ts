export type UserRole =
  | "ADMIN"
  | "DEVELOPER"
  | "DESIGNER"
  | "MARKETING"
  | "QA"
  | "FINANCE"
  | "SALES";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}
