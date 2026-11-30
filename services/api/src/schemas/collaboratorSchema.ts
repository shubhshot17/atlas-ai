import { z } from "zod";

export const collaboratorSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  role: z.enum(["viewer","editor"]).default("viewer"),
});
