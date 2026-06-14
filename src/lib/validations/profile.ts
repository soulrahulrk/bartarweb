import { z } from "zod"

export const profileInputSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80),
  username: z
    .string()
    .trim()
    .min(3, "Username is too short")
    .max(30, "Username is too long")
    .regex(/^[a-z0-9_]+$/, "Lowercase letters, numbers, and underscores only"),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number")
    .optional()
    .or(z.literal(""))
    .nullable(),
  city: z.string().trim().max(80).optional().nullable(),
  state: z.string().trim().max(80).optional().nullable(),
  bio: z.string().trim().max(500).optional().nullable(),
})

export type ProfileInput = z.infer<typeof profileInputSchema>
