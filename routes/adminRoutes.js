const express = require('express');
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

const requireAdmin = (req, res, next) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
    }
    next();
};

router.post(
    '/login',
    [
        body('email').isEmail().withMessage('Valid email required'),
        body('password').notEmpty().withMessage('Password required')
    ],
    adminController.login
);

// All routes below require authentication
router.use(authMiddleware);
router.use(requireAdmin);

// Services
router.get('/services', adminController.getServices);
router.post(
    '/services',
    [
        body('title').notEmpty().withMessage('Title required')
    ],
    adminController.createService
);
router.put(
    '/services/:id',
    [
        body('title').notEmpty().withMessage('Title required')
    ],
    adminController.updateService
);
router.delete('/services/:id', adminController.deleteService);

// Obituaries
router.get('/obituaries', adminController.getObituaries);
router.post(
    '/obituaries',
    [
        body('name').notEmpty().withMessage('Name required')
    ],
    adminController.createObituary
);
router.put(
    '/obituaries/:id',
    [
        body('name').notEmpty().withMessage('Name required')
    ],
    adminController.updateObituary
);
router.delete('/obituaries/:id', adminController.deleteObituary);

// Testimonials
router.get('/testimonials', adminController.getTestimonials);
router.post(
    '/testimonials',
    [
        body('name').notEmpty().withMessage('Name required'),
        body('message').notEmpty().withMessage('Message required')
    ],
    adminController.createTestimonial
);
router.put(
    '/testimonials/:id',
    [
        body('name').notEmpty().withMessage('Name required'),
        body('message').notEmpty().withMessage('Message required')
    ],
    adminController.updateTestimonial
);
router.delete('/testimonials/:id', adminController.deleteTestimonial);

// Contact messages
router.get('/messages', adminController.getMessages);
router.delete('/messages/:id', adminController.deleteMessage);

// Settings
router.get('/settings', adminController.getSettings);
router.put(
    '/settings',
    [
        body().custom(value => {
            if (Object.keys(value).length === 0) throw new Error('No settings provided');
            return true;
        })
    ],
    adminController.updateSettings
);

module.exports = router;
