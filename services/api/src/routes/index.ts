import { Router } from "express";
import { getHealth } from "../controllers/healthController.js";
import { deleteTrip, getDestination, getTrip, listDestinations, listTrips, updateTrip, validateTripCreation } from "../controllers/tripController.js";
import { validateBody } from "../middleware/validateBody.js";
import { tripCreationSchema, tripUpdateSchema } from "../schemas/tripCreationSchema.js";
import { recommendationSchema } from "../schemas/recommendationSchema.js";
import { recommend } from "../services/recommender.js";
import { addCollaborator, enablePublicShare, getPublicTrip, removeCollaborator, revokePublicShare } from "../controllers/tripController.js";
import { collaboratorSchema } from "../schemas/collaboratorSchema.js";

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
router.post("/v1/trips/:tripId/collaborators", validateBody(collaboratorSchema), addCollaborator);
router.delete("/v1/trips/:tripId/collaborators/:email", removeCollaborator);
router.post("/v1/trips/:tripId/share", enablePublicShare);
router.delete("/v1/trips/:tripId/share", revokePublicShare);
router.get("/v1/share/:token", getPublicTrip);
router.post("/v1/recommendations", validateBody(recommendationSchema), (request, response) => {
  response.json({ data:recommend(request.body) });
});

export default router;
