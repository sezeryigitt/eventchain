const Ticket = require("./ticket.model");
const { toPublicId } = require("../../shared/utils/format");
const { isValidObjectId } = require("../../shared/utils/validate");

/**
 * GET /api/tickets
 * List all tickets with event information
 */
async function listTickets(req, res, next) {
  try {
    const tickets = await Ticket.find()
      .populate("event_id", "title ticket_image_url")
      .sort({ created_at: -1 })
      .lean();

    const formattedTickets = tickets.map((ticket) => {
      const base = toPublicId(ticket);
      return {
        ...base,
        event_id: ticket.event_id?._id?.toString() || ticket.event_id,
        event_title: ticket.event_id?.title,
        ticket_image_url: ticket.event_id?.ticket_image_url,
      };
    });

    res.json(formattedTickets);
  } catch (e) {
    next(e);
  }
}

/**
 * GET /api/events/:id/tickets
 * Get tickets for a specific event
 */
async function getEventTickets(req, res, next) {
  try {
    const id = req.params.id;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: "invalid_event_id" });
    }

    const tickets = await Ticket.find({ event_id: id })
      .sort({ created_at: -1 })
      .lean();

    const formattedTickets = tickets.map((ticket) => ({
      ...ticket,
      id: ticket._id.toString(),
      event_id: ticket.event_id.toString(),
      _id: undefined,
    }));

    res.json(formattedTickets);
  } catch (e) {
    next(e);
  }
}

module.exports = {
  listTickets,
  getEventTickets
};
