const express = require("express");
const router = express.Router();

// Import feature routes
const eventRoutes = require("../features/events/event.routes");
const ticketRoutes = require("../features/tickets/ticket.routes");
const purchaseRoutes = require("../features/purchases/purchase.routes");
const userRoutes = require("../features/users/user.routes");
const qrRoutes = require("../features/qr/qr.routes");

// Mount routes
router.use("/events", eventRoutes);
router.use("/tickets", ticketRoutes);
router.use("/purchases", purchaseRoutes);
router.use("/users", userRoutes);
router.use("/purchases", qrRoutes); // QR routes are under /purchases/:id/qr

// Helper routes from events feature (backward compatibility)
const eventController = require("../features/events/event.controller");
router.get("/cities", eventController.getCities);
router.get("/categories", eventController.getCategories);
router.get("/subcategories", eventController.getSubcategories);
router.get("/test-state", eventController.testState);

// Transfer route from users feature
const userController = require("../features/users/user.controller");
router.post("/transfer", userController.transferTicket);

module.exports = router;
