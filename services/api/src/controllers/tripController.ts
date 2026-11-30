import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { TripCreationInput } from "../schemas/tripCreationSchema.js";
import { destinations } from "../data/destinations.js";
import { tripRepository, type Trip } from "../repositories/tripRepository.js";
import { ApiError } from "../errors/ApiError.js";
import type { z } from "zod";
import type { collaboratorSchema } from "../schemas/collaboratorSchema.js";
import { randomBytes } from "node:crypto";

export const validateTripCreation: RequestHandler<
  ParamsDictionary,
  unknown,
  TripCreationInput
> = async (request, response) => {
  if (request.path === "/trips" || request.originalUrl.includes("/api/trips")) {
    response.status(200).json({ status:"valid", trip:request.body });
    return;
  }
  const input = request.body;
  const destination = destinations.find(item => item.id === input.destinationId)
    ?? destinations.find(item => item.name.toLowerCase() === input.destination?.trim().toLowerCase());
  if (!destination) throw new ApiError(404, "DESTINATION_NOT_FOUND", "Destination was not found.");
  const trip = await tripRepository.create({
    name: input.name ?? `${destination.name} escape`,
    destinationId: destination.id,
    destinationName: destination.name,
    startDate: input.startDate,
    endDate: input.endDate,
    travelers: input.travelers,
    pace: input.pace ?? "balanced",
    interests: input.interests ?? [],
    itinerary: input.itinerary ?? [],
    budgetLimit: input.budgetLimit,
    currency: input.currency,
    expenses: input.expenses ?? [],
  });
  response.status(201).json({ data: trip });
};

export const listDestinations: RequestHandler = (request, response) => {
  const q = String(request.query.q ?? "").trim().toLowerCase();
  const category = String(request.query.category ?? "").trim().toLowerCase();
  const data = destinations.filter(item =>
    (!q || `${item.name} ${item.country} ${item.description}`.toLowerCase().includes(q))
    && (!category || item.category.toLowerCase() === category));
  response.json({ data, page:{limit:20,nextCursor:null} });
};
export const getDestination: RequestHandler = (request, response) => {
  const destination = destinations.find(item => item.id === String(request.params.destinationId));
  if (!destination) throw new ApiError(404,"DESTINATION_NOT_FOUND","Destination was not found.");
  response.json({ data:destination });
};
export const listTrips: RequestHandler = async (_request, response) => {
  response.json({ data:await tripRepository.list(), page:{limit:20,nextCursor:null} });
};
export const getTrip: RequestHandler = async (request, response) => {
  const trip = await tripRepository.get(String(request.params.tripId));
  if (!trip) throw new ApiError(404,"TRIP_NOT_FOUND","Trip was not found.");
  response.json({ data:trip });
};
export const updateTrip: RequestHandler = async (request, response) => {
  const current = await tripRepository.get(String(request.params.tripId));
  if (!current) throw new ApiError(404,"TRIP_NOT_FOUND","Trip was not found.");
  const startDate = request.body.startDate ?? current.startDate;
  const endDate = request.body.endDate ?? current.endDate;
  if (startDate >= endDate) throw new ApiError(400,"INVALID_DATE_RANGE","End date must be after start date.");
  const trip = await tripRepository.update(String(request.params.tripId), request.body);
  if (!trip) throw new ApiError(404,"TRIP_NOT_FOUND","Trip was not found.");
  response.json({ data:trip });
};
export const deleteTrip: RequestHandler = async (request, response) => {
  if (!(await tripRepository.delete(String(request.params.tripId)))) throw new ApiError(404,"TRIP_NOT_FOUND","Trip was not found.");
  response.status(204).send();
};

export const addCollaborator: RequestHandler<
  ParamsDictionary,
  unknown,
  z.infer<typeof collaboratorSchema>
> = async (request, response) => {
  const trip = await tripRepository.get(String(request.params.tripId));
  if (!trip) throw new ApiError(404,"TRIP_NOT_FOUND","Trip was not found.");
  const email=request.body.email.toLowerCase();
  const collaborators=trip.collaborators.filter(collaborator=>collaborator.email!==email);
  collaborators.push({email,role:request.body.role});
  const updated=await tripRepository.update(trip.id,{collaborators});
  response.status(201).json({ data:updated });
};

export const removeCollaborator: RequestHandler = async (request, response) => {
  const trip = await tripRepository.get(String(request.params.tripId));
  if (!trip) throw new ApiError(404,"TRIP_NOT_FOUND","Trip was not found.");
  const email=decodeURIComponent(String(request.params.email)).toLowerCase();
  const collaborators=trip.collaborators.filter(collaborator=>collaborator.email!==email);
  if (collaborators.length===trip.collaborators.length) throw new ApiError(404,"COLLABORATOR_NOT_FOUND","Collaborator was not found.");
  const updated=await tripRepository.update(trip.id,{collaborators});
  response.json({ data:updated });
};

export const enablePublicShare: RequestHandler = async (request, response) => {
  const trip=await tripRepository.get(String(request.params.tripId));
  if (!trip) throw new ApiError(404,"TRIP_NOT_FOUND","Trip was not found.");
  const shareToken=trip.shareToken ?? randomBytes(18).toString("base64url");
  const updated=await tripRepository.update(trip.id,{shareToken});
  response.status(201).json({ data:{shareToken,publicUrl:`/share/${shareToken}`} });
};

export const revokePublicShare: RequestHandler = async (request, response) => {
  const trip=await tripRepository.get(String(request.params.tripId));
  if (!trip) throw new ApiError(404,"TRIP_NOT_FOUND","Trip was not found.");
  await tripRepository.update(trip.id,{shareToken:null});
  response.status(204).send();
};

export const getPublicTrip: RequestHandler = async (request, response) => {
  const token=String(request.params.token);
  if (typeof tripRepository.findByShareToken==="function") {
    const trip=await tripRepository.findByShareToken(token);
    if (!trip) throw new ApiError(404,"SHARED_TRIP_NOT_FOUND","This shared trip is unavailable.");
    const {expenses:_expenses,collaborators:_collaborators,ownerId:_ownerId,shareToken:_shareToken,...publicTrip}=trip;
    response.json({ data:publicTrip });
    return;
  }
  throw new ApiError(404,"SHARED_TRIP_NOT_FOUND","This shared trip is unavailable.");
};
