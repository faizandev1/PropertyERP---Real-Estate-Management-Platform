import { apiClient } from "./apiClient";
import type { LoginRequest, LoginResponse } from "../types/auth";

export type RegisterRequest = {
  fullName: string;
  email?: string;
  phone: string;
  password: string;
  accountType: "buyer" | "seller";
};

export const loginUser = async (
  data: LoginRequest
): Promise<LoginResponse> => {
  const response = await apiClient.post<LoginResponse>("/api/Auth/login", data);
  return response.data;
};

export const registerUser = async (
  data: RegisterRequest
): Promise<LoginResponse> => {
  const response = await apiClient.post<LoginResponse>(
    "/api/Auth/register",
    data
  );

  return response.data;
};