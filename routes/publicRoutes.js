const express = require('express');
const { body } = require('express-validator');
const publicController = require('../controllers/publicController');

const router = express.Router();

router.get('/services', publicController.getServices);
router.get('/services/:id', publicController.getServiceById);

router.get('/obituaries', publicController.getObituaries);
router.get('/obituaries/:id', publicController.getObituaryById);

router.get('/testimonials', publicController.getTestimonials);

router.post(
    '/contact',
    [
        body('name').notEmpty().withMessage('Name is required'),
        body('email').isEmail().withMessage('Valid email required'),
        body('message').notEmpty().withMessage('Message is required')
    ],
    publicController.submitContact
);

router.get('/settings', publicController.getSettings);

// FAQ routes
router.get('/faq/categories', publicController.getFaqCategories);
router.get('/faq/categories/:categoryId/questions', publicController.getQuestionsByCategory);
router.get('/faq/questions/:id', publicController.getQuestionById);

module.exports = router;