import { User } from './user.model';

export interface LoginRequest {
  email: string;
  password: string;
}

/** Signup never accepts a role: the server always creates a faculty account. */
export interface SignupRequest extends Pick<User, 'employeeId' | 'name' | 'email' | 'department'> {
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

/** Returned by login, signup and session lookup. The session itself is an httpOnly cookie. */
export interface Session {
  user: User;
}

export type UpdateProfileRequest = Partial<Pick<User, 'employeeId' | 'name' | 'department'>>;

export interface ChangeEmailRequest {
  email: string;
  currentPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface DeleteAccountRequest {
  currentPassword: string;
}
