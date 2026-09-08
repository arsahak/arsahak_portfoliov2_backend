import { Router } from "express";
import {
  createClient,
  deleteClient,
  getClient,
  listClients,
  updateClient,
} from "../controllers/client.controller";
import { authorize, protect } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  createClientRules,
  updateClientRules,
} from "../validators/client.validator";

const router = Router();
const staffOnly = [protect, authorize("manager", "admin", "superadmin")];

/**
 * @swagger
 * tags:
 *   name: Clients
 *   description: Paginated client account management for staff
 */

router
  .route("/")
  .get(...staffOnly, listClients)
  .post(...staffOnly, createClientRules, validate, createClient);

router
  .route("/:id")
  .get(...staffOnly, getClient)
  .patch(...staffOnly, updateClientRules, validate, updateClient)
  .delete(...staffOnly, deleteClient);

export default router;
