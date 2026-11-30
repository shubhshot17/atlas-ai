import { Router } from "express";
import { getHealth } from "../controllers/healthController.js";
import { deleteTrip, getDestination, getTrip, listDestinations, listTrips, updateTrip, validateTripCreation } from "../controllers/tripController.js";
import { validateBody } from "../middleware/validateBody.js";
import { tripCreationSchema, tripUpdateSchema } from "../schemas/tripCreationSchema.js";

const router = Router();

router.get("/health", getHealth);
router.post("/trips", validateBody(tripCreationSchema), validateTripCreation);
router.get("/v1/health", getHealth);
router.get("/v1/destinations", listDestinations);
router.get("/v1/destinations/:destinationId", getDestination);
router.get("/v1/trips", listTrips);
router.post("/v1/trips", validateBody(tripCreationSchema), validateTripCreation);
router.get("/v1/trips/:tripId", getTrip);
router.patch("/v1/trips/:tripId", validateBody(tripUpdateSchema), updateTrip);
router.delete("/v1/trips/:tripId", deleteTrip);

export default router;
