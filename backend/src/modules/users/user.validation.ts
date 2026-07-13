import { z } from "zod";

export const userValidation = {
  updateProfile: z.object({
    body: z.object({
      name: z.string().min(2, "Name must be at least 2 characters long").optional(),
      email: z.string().email("Invalid email format").optional(),
      avatar: z.string().optional(),
      city: z.string().optional(),
      pincode: z.string().regex(/^\d{6}$/, "Pincode must be exactly 6 digits").optional(),
      about: z.string().optional(),
      preferences: z.object({
        emailNotifications: z.boolean().optional(),
        smsNotifications: z.boolean().optional(),
        showPhonePublicly: z.boolean().optional(),
      }).optional(),
    }),
  }),
};
