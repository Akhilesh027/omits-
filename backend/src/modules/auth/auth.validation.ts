import { z } from "zod";

export const authValidation = {
  register: z.object({
    body: z.object({
      name: z.string({ required_error: "Full name is required" }).min(2, "Name must be at least 2 characters long"),
      email: z.string({ required_error: "Email is required" }).email("Invalid email format"),
      phone: z.string({ required_error: "Mobile number is required" }).regex(/^\d{10}$/, "Mobile number must be exactly 10 digits"),
      password: z.string({ required_error: "Password is required" }).min(6, "Password must be at least 6 characters long"),
    }),
  }),

  login: z.object({
    body: z.object({
      phone: z.string({ required_error: "Mobile number is required" }).regex(/^\d{10}$/, "Mobile number must be exactly 10 digits"),
      password: z.string({ required_error: "Password is required" }),
    }),
  }),

  verifyOtp: z.object({
    body: z.object({
      phone: z.string({ required_error: "Mobile number is required" }).regex(/^\d{10}$/, "Mobile number must be exactly 10 digits"),
      otp: z.string({ required_error: "OTP code is required" }).regex(/^\d{6}$/, "OTP must be exactly 6 digits"),
    }),
  }),
};
