const express = require('express');
const { body } = require('express-validator');
const adminFaqController = require('../controllers/adminFaqController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// All routes require authentication and admin role (checked in controller)
router.use(authMiddleware);

// Categories
router.get('/categories', adminFaqController.getAllCategories);
router.get('/categories/:id', adminFaqController.getCategory);
router.post(
    '/categories',
    [
        body('name').notEmpty().withMessage('Category name required')
    ],
    adminFaqController.createCategory
);
router.put('/categories/:id', adminFaqController.updateCategory);
router.delete('/categories/:id', adminFaqController.deleteCategory);

// Questions
router.get('/questions', adminFaqController.getAllQuestions);
router.get('/questions/:id', adminFaqController.getQuestion);
router.post(
    '/questions',
    [
        body('category_id').isInt().withMessage('Valid category ID required'),
        body('question').notEmpty().withMessage('Question required'),
        body('answer').notEmpty().withMessage('Answer required')
    ],
    adminFaqController.createQuestion
);
router.put('/questions/:id', adminFaqController.updateQuestion);
router.delete('/questions/:id', adminFaqController.deleteQuestion);

module.exports = router;