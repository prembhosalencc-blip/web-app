const express = require('express');
const {
  createEvent,
  getEvents,
  getEvent,
  updateEvent,
  deleteEvent,
  completeEvent,
  shareEvent,
  getUpcomingEvents,
} = require('../controllers/eventController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, createEvent);
router.get('/', auth, getEvents);
router.get('/upcoming/list', auth, getUpcomingEvents);
router.get('/:id', auth, getEvent);
router.put('/:id', auth, updateEvent);
router.delete('/:id', auth, deleteEvent);
router.put('/:id/complete', auth, completeEvent);
router.post('/:id/share', auth, shareEvent);

module.exports = router;