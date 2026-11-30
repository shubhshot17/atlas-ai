import mongoose, { Schema, type InferSchemaType } from "mongoose";

const itineraryItemSchema = new Schema({
  id: { type: String, required: true },
  day: { type: Number, required: true, min: 1 },
  title: { type: String, required: true, trim: true },
  time: { type: String, default: "" },
  notes: { type: String, default: "" },
}, { _id: false });

const expenseSchema = new Schema({
  id: { type: String, required: true },
  category: { type: String, enum: ["stay","transport","food","activities","shopping","other"], required: true },
  description: { type: String, trim: true, default: "" },
  amount: { type: Number, required: true, min: 0 },
  date: { type: String, default: "" },
}, { _id: false });

const collaboratorSchema = new Schema({
  email: { type: String, required: true, lowercase: true, trim: true },
  role: { type: String, enum: ["viewer","editor"], default: "viewer" },
}, { _id: false });

const tripSchema = new Schema({
  name: { type: String, required: true, trim: true },
  destinationId: { type: String, required: true, index: true },
  destinationName: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  travelers: { type: Number, required: true, min: 1, max: 20 },
  pace: { type: String, enum: ["relaxed", "balanced", "packed"], default: "balanced" },
  interests: { type: [String], default: [] },
  status: { type: String, enum: ["planning", "upcoming", "completed"], default: "planning" },
  budgetEstimate: { type: Number, required: true, min: 0 },
  budgetLimit: { type: Number, required: true, min: 0, default: 0 },
  currency: { type: String, uppercase: true, trim: true, default: "USD" },
  expenses: { type: [expenseSchema], default: [] },
  ownerId: { type: String, default: "demo-owner" },
  collaborators: { type: [collaboratorSchema], default: [] },
  shareToken: { type: String, default: null, index: true, sparse: true },
  itinerary: { type: [itineraryItemSchema], default: [] },
  deletedAt: { type: Date, default: null },
}, {
  timestamps: true,
  collection: "trips",
  toJSON: {
    transform: (_document, result) => {
      const output = result as unknown as Record<string, unknown>;
      output.id = String(output._id);
      delete output._id;
      delete output.__v;
      delete output.deletedAt;
      return output;
    },
  },
});

export type TripDocument = InferSchemaType<typeof tripSchema>;
export const TripModel = mongoose.models.Trip ?? mongoose.model("Trip", tripSchema);
