export type LoginRequest = {
  phoneOrEmail: string;
  password: string;
};

export type LoginResponse = {
  success: boolean;
  message: string;
  token: string;
  userId: string;
  fullName: string;
  email?: string;
  phone: string;
  accountType: "admin" | "seller" | "buyer";
  status: string;
};