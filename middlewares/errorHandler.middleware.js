const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`);

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: 'Erreur de validation', details: errors });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({ error: `La valeur du champ "${field}" est déjà utilisée.` });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Identifiant invalide.' });
  }

  res.status(err.status || 500).json({
    error: err.message || 'Erreur interne du serveur.',
  });
};

module.exports = errorHandler;
