const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { getAllEvents, getEventById, createEvent, deleteEvent } = require('../controllers/event.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: 'Données invalides', details: errors.array() });
  }
  next();
};

const eventValidationRules = [
  body('title')
    .trim()
    .notEmpty().withMessage('Le titre est requis')
    .isLength({ min: 3 }).withMessage('Le titre doit contenir au moins 3 caractères'),
  body('description')
    .notEmpty().withMessage('La description est requise')
    .isLength({ min: 10 }).withMessage('La description doit contenir au moins 10 caractères'),
  body('date')
    .notEmpty().withMessage('La date est requise')
    .isISO8601().withMessage('La date doit être au format ISO8601 (ex: 2026-01-12)'),
  body('location')
    .trim()
    .notEmpty().withMessage('Le lieu est requis'),
  body('category')
    .notEmpty().withMessage('La catégorie est requise')
    .isIn(['cours', 'atelier', 'conference', 'networking'])
    .withMessage('Catégorie invalide. Valeurs : cours, atelier, conference, networking'),
  body('capacity')
    .optional()
    .isInt({ min: 1 }).withMessage('La capacité doit être un entier positif'),
];

router.get('/', getAllEvents);
router.get('/:id', getEventById);
router.post('/', authMiddleware, eventValidationRules, validateRequest, createEvent);
router.delete('/:id', authMiddleware, deleteEvent);

module.exports = router;
