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
  itinerary: z.array(z.object({
    id: z.string(),
    day: z.number().int().min(1),
    title: z.string().trim(),
    time: z.string(),
    notes: z.string(),
  })).optional(),
}).superRefine(({ destinationId, destination, startDate, endDate }, context) => {
  if (startDate >= endDate) {
    context.addIssue({
      code: "custom",
      path: ["endDate"],
      message: "End date must be after start date.",
    });
  }
});

export type TripCreationInput = z.infer<typeof tripCreationSchema>;

export const tripUpdateSchema = z.object({
  name: z.string().trim().min(1).optional(),
  startDate: isoDateSchema.optional(),
  endDate: isoDateSchema.optional(),
  travelers: z.coerce.number().int().min(1).max(20).optional(),
  pace: z.enum(["relaxed","balanced","packed"]).optional(),
  interests: z.array(z.string()).optional(),
  status: z.enum(["planning","upcoming","completed"]).optional(),
  itinerary: z.array(z.object({
    id: z.string(),
    day: z.number().int().min(1),
    title: z.string().trim().min(1),
    time: z.string(),
    notes: z.string(),
  })).optional(),
}).partial();
