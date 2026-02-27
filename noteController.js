const Note = require('../models/Note');
const { noteSchema } = require('../utils/validators');

// @route   POST /api/notes
// @desc    Create a new note
// @access  Private
exports.createNote = async (req, res) => {
  try {
    const { error, value } = noteSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const note = new Note({
      ...value,
      createdBy: req.user.userId,
      sharedWith: [req.user.userId],
    });

    await note.save();
    await note.populate(['createdBy', 'sharedWith', 'lastModifiedBy']);

    res.status(201).json({
      message: 'Note created successfully',
      note,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @route   GET /api/notes
// @desc    Get all notes for current user
// @access  Private
exports.getNotes = async (req, res) => {
  try {
    const { search } = req.query;

    let query = {
      $or: [{ createdBy: req.user.userId }, { sharedWith: req.user.userId }],
    };

    if (search) {
      query.$text = { $search: search };
    }

    const notes = await Note.find(query)
      .populate(['createdBy', 'sharedWith', 'lastModifiedBy'])
      .sort({ isPinned: -1, createdAt: -1 });

    res.status(200).json({
      count: notes.length,
      notes,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @route   GET /api/notes/:id
// @desc    Get a specific note
// @access  Private
exports.getNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id).populate([
      'createdBy',
      'sharedWith',
      'lastModifiedBy',
    ]);

    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    // Check if user has access
    if (
      note.createdBy._id.toString() !== req.user.userId &&
      !note.sharedWith.some((id) => id.toString() === req.user.userId)
    ) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.status(200).json(note);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @route   PUT /api/notes/:id
// @desc    Update a note
// @access  Private
exports.updateNote = async (req, res) => {
  try {
    let note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    // Check if user is the creator
    if (note.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Only creator can update note' });
    }

    const { error, value } = noteSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    note = await Note.findByIdAndUpdate(req.params.id, 
      {
        ...value,
        lastModifiedBy: req.user.userId,
      }, 
      { new: true, runValidators: true }
    ).populate(['createdBy', 'sharedWith', 'lastModifiedBy']);

    res.status(200).json({
      message: 'Note updated successfully',
      note,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @route   DELETE /api/notes/:id
// @desc    Delete a note
// @access  Private
exports.deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    // Check if user is the creator
    if (note.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Only creator can delete note' });
    }

    await Note.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: 'Note deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @route   POST /api/notes/:id/share
// @desc    Share note with another user
// @access  Private
exports.shareNote = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    let note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    if (note.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Only creator can share note' });
    }

    if (!note.sharedWith.includes(userId)) {
      note.sharedWith.push(userId);
      await note.save();
    }

    await note.populate(['createdBy', 'sharedWith']);

    res.status(200).json({
      message: 'Note shared successfully',
      note,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};