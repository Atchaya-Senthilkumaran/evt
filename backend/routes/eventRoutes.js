const express = require('express');
const {
  getEventStats,
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/eventController');

const router = express.Router();

// Keep /stats before /:id so Express does not treat "stats" as an ObjectId
router.get('/stats', getEventStats);
router.route('/').get(getEvents).post(createEvent);
router.route('/:id').get(getEventById).put(updateEvent).delete(deleteEvent);

module.exports = router;
