import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { TripModel } from "../models/Trip.js";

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
  budgetLimit: number;
  currency: string;
  expenses: {id:string;category:"stay"|"transport"|"food"|"activities"|"shopping"|"other";description:string;amount:number;date:string}[];
  ownerId:string;
  collaborators:{email:string;role:"viewer"|"editor"}[];
  shareToken:string|null;
  itinerary: { id:string; day:number; title:string; time:string; notes:string }[];
  createdAt: string;
  updatedAt: string;
}

const trips = new Map<string, Trip>();

export const tripRepository = {
  findByShareToken: async (token:string) => {
    if (mongoose.connection.readyState===1) {
      const row=await TripModel.findOne({shareToken:token,deletedAt:null}).lean();
      if (!row) return undefined;
      return {...row,id:String(row._id),createdAt:row.createdAt?.toISOString(),updatedAt:row.updatedAt?.toISOString()} as unknown as Trip;
    }
    return [...trips.values()].find(trip=>trip.shareToken===token);
  },
  list: async () => {
    if (mongoose.connection.readyState === 1) {
      const rows = await TripModel.find({ deletedAt: null }).sort({ createdAt: -1 }).lean();
      return rows.map(row => ({ ...row, id: String(row._id), createdAt: row.createdAt?.toISOString(), updatedAt: row.updatedAt?.toISOString() }) as unknown as Trip);
    }
    return [...trips.values()].sort((a,b) => b.createdAt.localeCompare(a.createdAt));
  },
  get: async (id:string) => {
    if (mongoose.connection.readyState === 1) {
      const row = await TripModel.findOne({ _id:id, deletedAt:null }).lean();
      if (!row) return undefined;
      return { ...row, id:String(row._id), createdAt:row.createdAt?.toISOString(), updatedAt:row.updatedAt?.toISOString() } as unknown as Trip;
    }
    return trips.get(id);
  },
  create: async (input: Omit<Trip,"id"|"createdAt"|"updatedAt"|"status"|"budgetEstimate"|"budgetLimit"|"currency"|"expenses"|"ownerId"|"collaborators"|"shareToken"> & Partial<Pick<Trip,"budgetLimit"|"currency"|"expenses"|"ownerId"|"collaborators"|"shareToken">>) => {
    const now = new Date().toISOString();
    const trip: Trip = {
      ...input,
      id:`trp_${randomUUID().slice(0,8)}`,
      status:"planning",
      budgetEstimate:input.travelers * 180,
      budgetLimit:input.budgetLimit ?? input.travelers * 180,
      currency:input.currency ?? "USD",
      expenses:input.expenses ?? [],
      ownerId:input.ownerId ?? "demo-owner",
      collaborators:input.collaborators ?? [],
      shareToken:input.shareToken ?? null,
      itinerary:input.itinerary ?? [],
      createdAt:now,
      updatedAt:now,
    };
    if (mongoose.connection.readyState === 1) {
      const row = await TripModel.create(trip);
      return { ...trip, id:String(row._id), createdAt:row.createdAt.toISOString(), updatedAt:row.updatedAt.toISOString() };
    }
    trips.set(trip.id, trip);
    return trip;
  },
  update: async (id:string, patch: Partial<Trip>) => {
    if (mongoose.connection.readyState === 1) {
      if (!mongoose.isValidObjectId(id)) return undefined;
      const row = await TripModel.findOneAndUpdate({ _id:id, deletedAt:null }, patch, { new:true, runValidators:true }).lean();
      if (!row) return undefined;
      return { ...row, id:String(row._id), createdAt:row.createdAt?.toISOString(), updatedAt:row.updatedAt?.toISOString() } as unknown as Trip;
    }
    const current = trips.get(id);
    if (!current) return undefined;
    const updated = { ...current, ...patch, id:current.id, createdAt:current.createdAt, updatedAt:new Date().toISOString() };
    trips.set(id, updated);
    return updated;
  },
  delete: async (id:string) => {
    if (mongoose.connection.readyState === 1) {
      if (!mongoose.isValidObjectId(id)) return false;
      const row = await TripModel.findOneAndUpdate({ _id:id, deletedAt:null }, { deletedAt:new Date() });
      return Boolean(row);
    }
    return trips.delete(id);
  },
};
