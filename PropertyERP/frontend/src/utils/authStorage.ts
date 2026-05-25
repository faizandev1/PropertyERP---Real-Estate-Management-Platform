import type { LoginResponse } from "../types/auth";

const TOKEN_KEY = "property_erp_token";
const USER_KEY = "property_erp_user";

export const saveAuthData = (data: LoginResponse) => {
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(USER_KEY, JSON.stringify(data));
};

export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const getUser = (): LoginResponse | null => {
  const userJson = localStorage.getItem(USER_KEY);

  if (!userJson) {
    return null;
  }

  try {
    return JSON.parse(userJson) as LoginResponse;
  } catch {
    return null;
  }
};

export const clearAuthData = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const isLoggedIn = () => {
  return Boolean(getToken());
};