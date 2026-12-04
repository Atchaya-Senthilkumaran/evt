const mongoose = require('mongoose');
const Event = require('../models/Event');
const { EVENT_STATUSES } = require('../models/Event');

/**
 * Wraps async route handlers and forwards errors to Express error middleware.
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/**
 * Escapes special regular expression characters in search strings.
 */
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Builds a sanitized event payload from the request body.
 */
const extractEventPayload = (body) => {
  const payload = {};
  const stringFields = ['name', 'description', 'venue', 'organizerName', 'status'];

  stringFields.forEach((field) => {
    if (body[field] !== undefined) {
      payload[field] = typeof body[field] === 'string' ? body[field].trim() : body[field];
    }
  });

  if (body.dateTime !== undefined) {
    const parsedDate = new Date(body.dateTime);
    if (Number.isNaN(parsedDate.getTime())) {
      const error = new Error('Please provide a valid date and time');
      error.statusCode = 400;
      throw error;
    }
    payload.dateTime = parsedDate;
  }

  if (body.maxParticipants !== undefined) {
    const numericLimit = Number(body.maxParticipants);
    if (!Number.isFinite(numericLimit)) {
      const error = new Error('Maximum participants must be a valid number');
      error.statusCode = 400;
      throw error;
    }
    payload.maxParticipants = numericLimit;
  }

  return payload;
};

/**
 * Validates that an ID parameter is a valid MongoDB ObjectId.
 */
const assertValidObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error('Invalid event ID format');
    error.statusCode = 400;
    throw error;
  }
};

/**
 * @desc    Get dashboard statistics and upcoming summary
 * @route   GET /api/events/stats
 */
const getEventStats = asyncHandler(async (req, res) => {
  const [statusAggregation, capacityAggregation, upcomingPreview] = await Promise.all([
    Event.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),
    Event.aggregate([
      {
        $group: {
          _id: null,
          totalCapacity: { $sum: '$maxParticipants' },
          avgCapacity: { $avg: '$maxParticipants' },
        },
      },
    ]),
    Event.find({ status: 'upcoming' }).sort({ dateTime: 1 }).limit(5).lean(),
  ]);

  const countsByStatus = {
    upcoming: 0,
    completed: 0,
    cancelled: 0,
  };

  statusAggregation.forEach((entry) => {
    if (Object.prototype.hasOwnProperty.call(countsByStatus, entry._id)) {
      countsByStatus[entry._id] = entry.count;
    }
  });

  const totalEvents =
    countsByStatus.upcoming + countsByStatus.completed + countsByStatus.cancelled;

  const capacityStats = capacityAggregation[0] || {
    totalCapacity: 0,
    avgCapacity: 0,
  };

  res.status(200).json({
    success: true,
    data: {
      totalEvents,
      upcomingEvents: countsByStatus.upcoming,
      completedEvents: countsByStatus.completed,
      cancelledEvents: countsByStatus.cancelled,
      totalCapacity: capacityStats.totalCapacity || 0,
      averageCapacity: Math.round(capacityStats.avgCapacity || 0),
      upcomingPreview,
    },
  });
});

/**
 * @desc    Get all events with optional search by name and status filter
 * @route   GET /api/events
 */
const getEvents = asyncHandler(async (req, res) => {
  const { search = '', status = '' } = req.query;
  const query = {};

  if (typeof search === 'string' && search.trim()) {
    query.name = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }

  if (typeof status === 'string' && status.trim() && status.trim().toLowerCase() !== 'all') {
    const normalizedStatus = status.trim().toLowerCase();
    if (!EVENT_STATUSES.includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status filter. Allowed values: ${EVENT_STATUSES.join(', ')}`,
      });
    }
    query.status = normalizedStatus;
  }

  const events = await Event.find(query).sort({ dateTime: 1, createdAt: -1 }).lean();

  res.status(200).json({
    success: true,
    count: events.length,
    data: events,
  });
});

/**
 * @desc    Get single event by ID
 * @route   GET /api/events/:id
 */
const getEventById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const event = await Event.findById(req.params.id).lean();
  if (!event) {
    return res.status(404).json({
      success: false,
      message: 'Event not found',
    });
  }

  res.status(200).json({
    success: true,
    data: event,
  });
});

/**
 * @desc    Create a new event
 * @route   POST /api/events
 */
const createEvent = asyncHandler(async (req, res) => {
  const payload = extractEventPayload(req.body);
  const createdEvent = await Event.create(payload);

  res.status(201).json({
    success: true,
    message: 'Event created successfully',
    data: createdEvent,
  });
});

/**
 * @desc    Update an existing event
 * @route   PUT /api/events/:id
 */
const updateEvent = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const payload = extractEventPayload(req.body);
  if (Object.keys(payload).length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Please provide at least one field to update',
    });
  }

  const updatedEvent = await Event.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });

  if (!updatedEvent) {
    return res.status(404).json({
      success: false,
      message: 'Event not found',
    });
  }

  res.status(200).json({
    success: true,
    message: 'Event updated successfully',
    data: updatedEvent,
  });
});

/**
 * @desc    Delete an event
 * @route   DELETE /api/events/:id
 */
const deleteEvent = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const deletedEvent = await Event.findByIdAndDelete(req.params.id);
  if (!deletedEvent) {
    return res.status(404).json({
      success: false,
      message: 'Event not found',
    });
  }

  res.status(200).json({
    success: true,
    message: 'Event deleted successfully',
    data: { id: deletedEvent._id },
  });
});

module.exports = {
  getEventStats,
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
};
