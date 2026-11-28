import { api } from "../api";
import type {
  MessageResponse,
  SigninResponse,
  SignupPayload,
  SignupResponse,
  User,
} from "../types";

export const authService = {
  async signup(payload: SignupPayload) {
    const { data } = await api.post<SignupResponse>("/auth/signup", payload);
    return data;
  },

  async signin(payload: { email: string; password: string }) {
    const { data } = await api.post<SigninResponse>("/auth/signin", payload);
    return data;
  },

  async forgotPassword(email: string) {
    const { data } = await api.post<MessageResponse>("/auth/forgotPasswords", { email });
    return data;
  },

  async verifyResetCode(resetCode: string) {
    const { data } = await api.post<MessageResponse>("/auth/verifyResetCode", { resetCode });
    return data;
  },

  async resetPassword(payload: { email: string; newPassword: string }) {
    const { data } = await api.put<MessageResponse>("/auth/resetPassword", payload);
    return data;
  },

  async changeMyPassword(payload: {
    currentPassword: string;
    password: string;
    rePassword: string;
  }) {
    const { data } = await api.put<MessageResponse>("/users/changeMyPassword", payload);
    return data;
  },

  async getMyProfile(userId: string) {
    const { data } = await api.get<{ data: User }>(`/users/${userId}`);
    return data;
  },

  async updateMyProfile(
    userId: string,
    payload: Partial<Pick<User, "name" | "email" | "phone">>,
  ) {
    const { data } = await api.put<{ data: User }>(`/users/${userId}`, payload);
    return data;
  },
};
