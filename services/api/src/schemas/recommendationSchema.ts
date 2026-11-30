import { z } from "zod";

export const recommendationSchema=z.object({
  interests:z.array(z.string()).max(20).default([]),
  pace:z.enum(["relaxed","balanced","packed"]).default("balanced"),
  days:z.number().int().min(1).max(14),
  travelers:z.number().int().min(1).max(20).default(1),
  budgetLevel:z.enum(["value","moderate","premium"]).optional(),
});
