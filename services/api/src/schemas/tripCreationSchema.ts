import { z } from "zod";

const isoDateSchema = z.iso.date({
  error: "Must be a valid date in YYYY-MM-DD format.",
});

export const tripCreationSchema = z.object({
  destinationId: z.string().trim().min(1, { error:"Destination is required." }).optional(),
  destination: z.string().trim().min(1, { error:"Destination is required." }).optional(),
  name: z.string().trim().min(1, { error:"Trip name is required." }).optional(),
  startDate: isoDateSchema,
  endDate: isoDateSchema,
  travelers: z.coerce.number().int().min(1).max(20),
  pace: z.enum(["relaxed","balanced","packed"]).optional(),
  interests: z.array(z.string()).optional(),
}).superRefine(({ destinationId, destination, startDate, endDate }, context) => {
  if (!destinationId && !destination) context.addIssue({ code:"custom", path:["destinationId"], message:"Destination is required." });
  if (startDate >= endDate) {
    context.addIssue({
      code: "custom",
      path: ["endDate"],
      message: "End date must be after start date.",
    });
  }
});

export type TripCreationInput = z.infer<typeof tripCreationSchema>;
