const Event = require('../models/Event.model');

const getAllEvents = async (req, res, next) => {
  try {
    const { category, q } = req.query;
    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { location: { $regex: q, $options: 'i' } },
      ];
    }

    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
};

const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Événement introuvable.' });
    }
    res.json(event);
  } catch (err) {
    next(err);
  }
};

const createEvent = async (req, res, next) => {
  try {
    const { title, description, date, location, category, capacity } = req.body;

    const event = new Event({ title, description, date, location, category, capacity });
    await event.save();

    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
};

const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Événement introuvable.' });
    }
    res.json({ message: 'Événement supprimé avec succès.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllEvents, getEventById, createEvent, deleteEvent };
