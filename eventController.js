const Event = require('../models/Event');
const { eventSchema } = require('../utils/validators');

// @route   POST /api/events
// @desc    Create a new event
// @access  Private
exports.createEvent = async (req, res) => {
  try {
    const { error, value } = eventSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const event = new Event({
      ...value,
      createdBy: req.user.userId,
      sharedWith: [req.user.userId],
    });

    await event.save();
    await event.populate(['createdBy', 'sharedWith']);

    res.status(201).json({
      message: 'Event created successfully',
      event,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @route   GET /api/events
// @desc    Get all events for current user
// @access  Private
exports.getEvents = async (req, res) => {
  try {
    const { sortBy = 'date' } = req.query;

    const events = await Event.find({
      $or: [{ createdBy: req.user.userId }, { sharedWith: req.user.userId }],
    })
      .populate(['createdBy', 'sharedWith'])
      .sort(sortBy === 'date' ? { date: 1 } : { priority: -1 });

    res.status(200).json({
      count: events.length,
      events,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @route   GET /api/events/upcoming
// @desc    Get upcoming events
// @access  Private
exports.getUpcomingEvents = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const events = await Event.find({
      date: { $gte: today },
      $or: [{ createdBy: req.user.userId }, { sharedWith: req.user.userId }],
    })
      .populate(['createdBy', 'sharedWith'])
      .sort({ date: 1 })
      .limit(10);

    res.status(200).json({
      count: events.length,
      events,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @route   GET /api/events/:id
// @desc    Get a specific event
// @access  Private
exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate([
      'createdBy',
      'sharedWith',
    ]);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if user has access
    if (
      event.createdBy._id.toString() !== req.user.userId &&
      !event.sharedWith.some((id) => id.toString() === req.user.userId)
    ) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @route   PUT /api/events/:id
// @desc    Update an event
// @access  Private
exports.updateEvent = async (req, res) => {
  try {
    let event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if user is the creator
    if (event.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Only creator can update event' });
    }

    const { error, value } = eventSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    event = await Event.findByIdAndUpdate(req.params.id, value, {
      new: true,
      runValidators: true,
    }).populate(['createdBy', 'sharedWith']);

    res.status(200).json({
      message: 'Event updated successfully',
      event,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @route   DELETE /api/events/:id
// @desc    Delete an event
// @access  Private
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if user is the creator
    if (event.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Only creator can delete event' });
    }

    await Event.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: 'Event deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @route   PUT /api/events/:id/complete
// @desc    Mark event as completed
// @access  Private
exports.completeEvent = async (req, res) => {
  try {
    let event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    event.isCompleted = !event.isCompleted;
    await event.save();

    res.status(200).json({
      message: 'Event status updated',
      event,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @route   POST /api/events/:id/share
// @desc    Share event with another user
// @access  Private
exports.shareEvent = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    let event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Only creator can share event' });
    }

    if (!event.sharedWith.includes(userId)) {
      event.sharedWith.push(userId);
      await event.save();
    }

    await event.populate(['createdBy', 'sharedWith']);

    res.status(200).json({
      message: 'Event shared successfully',
      event,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};