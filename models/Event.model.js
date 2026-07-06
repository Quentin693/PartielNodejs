const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le titre est requis'],
      trim: true,
      minlength: [3, 'Le titre doit contenir au moins 3 caractères'],
    },
    description: {
      type: String,
      required: [true, 'La description est requise'],
      minlength: [10, 'La description doit contenir au moins 10 caractères'],
    },
    date: {
      type: Date,
      required: [true, 'La date est requise'],
    },
    location: {
      type: String,
      required: [true, 'Le lieu est requis'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'La catégorie est requise'],
      enum: {
        values: ['cours', 'atelier', 'conference', 'networking'],
        message: 'Catégorie invalide. Valeurs autorisées : cours, atelier, conference, networking',
      },
    },
    capacity: {
      type: Number,
      default: 30,
      min: [1, 'La capacité doit être d\'au moins 1'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
