import { z } from "zod";

// Register validation
export const registerSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(50, "Name cannot exceed 50 characters"),

  email: z.string().trim().pipe(z.email("Enter a valid email address")),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Password cannot exceed 72 bytes",
    ),
});

// Login validation
export const loginSchema = z.strictObject({
  email: z.string().trim().pipe(z.email("Enter a valid email address")),

  password: z.string().min(1, "Password is required"),

  role: z.enum(["user", "admin"], {
    error: "Please select a valid role",
  }),
});
