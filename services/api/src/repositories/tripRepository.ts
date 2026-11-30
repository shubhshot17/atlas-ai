import { randomUUID } from "node:crypto";

export interface Trip {
  id: string;
  name: string;
  destinationId: string;
  destinationName: string;
  startDate: string;
  endDate: string;
  travelers: number;
  pace: "relaxed" | "balanced" | "packed";
  interests: string[];
  status: "planning" | "upcoming" | "completed";
  budgetEstimate: number;
  itinerary: { id:string; day:number; title:string; time:string; notes:string }[];
  createdAt: string;
  updatedAt: string;
}

const trips = new Map<string, Trip>();

export const tripRepository = {
  list: () => [...trips.values()].sort((a,b) => b.createdAt.localeCompare(a.createdAt)),
  get: (id:string) => trips.get(id),
  create: (input: Omit<Trip,"id"|"createdAt"|"updatedAt"|"status"|"budgetEstimate">) => {
    const now = new Date().toISOString();
    const trip: Trip = { ...input, id:`trp_${randomUUID().slice(0,8)}`, status:"planning", budgetEstimate:input.travelers * 180, itinerary:input.itinerary ?? [], createdAt:now, updatedAt:now };
    trips.set(trip.id, trip);
    return trip;
  },
  update: (id:string, patch: Partial<Trip>) => {
    const current = trips.get(id);
    if (!current) return undefined;
    const updated = { ...current, ...patch, id:current.id, createdAt:current.createdAt, updatedAt:new Date().toISOString() };
    trips.set(id, updated);
    return updated;
  },
  delete: (id:string) => trips.delete(id),
};
