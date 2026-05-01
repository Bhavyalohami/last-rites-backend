const express = require('express');
const faqController = require('../controllers/faqController');

const router = express.Router();

router.get('/categories', faqController.getCategories);
router.get('/categories/:categoryId/questions', faqController.getQuestionsByCategory);
router.get('/questions/:id', faqController.getQuestionById);

module.exports = router;