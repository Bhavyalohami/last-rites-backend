const fs = require('fs');
const path = require('path');

// Helper to ensure directory exists
function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// ============================================
// File contents
// ============================================
const files = [
  // Update testimonialModel.js to include update method
  {
    path: 'models/testimonialModel.js',
    content: `const db = require('../config/db');

const Testimonial = {
    async getAll() {
        const [rows] = await db.query('SELECT * FROM testimonials ORDER BY created_at DESC');
        return rows;
    },

    async getAllActive() {
        const [rows] = await db.query('SELECT * FROM testimonials WHERE is_active = TRUE ORDER BY created_at DESC');
        return rows;
    },

    async getById(id) {
        const [rows] = await db.query('SELECT * FROM testimonials WHERE id = ?', [id]);
        return rows[0];
    },

    async create(data) {
        const { name, message, rating, relation, is_featured, is_active } = data;
        const [result] = await db.query(
            'INSERT INTO testimonials (name, message, rating, relation, is_featured, is_active) VALUES (?, ?, ?, ?, ?, ?)',
            [name, message, rating || null, relation || null, is_featured || false, is_active !== false]
        );
        return result.insertId;
    },

    async update(id, data) {
        const { name, message, rating, relation, is_featured, is_active } = data;
        const [result] = await db.query(
            'UPDATE testimonials SET name = ?, message = ?, rating = ?, relation = ?, is_featured = ?, is_active = ? WHERE id = ?',
            [name, message, rating || null, relation || null, is_featured || false, is_active !== false, id]
        );
        return result.affectedRows;
    },

    async delete(id) {
        const [result] = await db.query('DELETE FROM testimonials WHERE id = ?', [id]);
        return result.affectedRows;
    }
};

module.exports = Testimonial;`
  },

  // Update serviceModel.js to include getAllActive
  {
    path: 'models/serviceModel.js',
    content: `const db = require('../config/db');

const Service = {
    async getAll() {
        const [rows] = await db.query('SELECT * FROM services ORDER BY created_at DESC');
        return rows;
    },

    async getAllActive() {
        const [rows] = await db.query('SELECT * FROM services WHERE is_active = TRUE ORDER BY created_at DESC');
        return rows;
    },

    async getById(id) {
        const [rows] = await db.query('SELECT * FROM services WHERE id = ?', [id]);
        return rows[0];
    },

    async create(serviceData) {
        const { title, description, price, image, category, duration, is_featured, is_active } = serviceData;
        const [result] = await db.query(
            'INSERT INTO services (title, description, price, image, category, duration, is_featured, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [title, description, price || null, image || null, category || null, duration || null, is_featured || false, is_active !== false]
        );
        return result.insertId;
    },

    async update(id, serviceData) {
        const { title, description, price, image, category, duration, is_featured, is_active } = serviceData;
        const [result] = await db.query(
            'UPDATE services SET title = ?, description = ?, price = ?, image = ?, category = ?, duration = ?, is_featured = ?, is_active = ? WHERE id = ?',
            [title, description, price || null, image || null, category || null, duration || null, is_featured || false, is_active !== false, id]
        );
        return result.affectedRows;
    },

    async delete(id) {
        const [result] = await db.query('DELETE FROM services WHERE id = ?', [id]);
        return result.affectedRows;
    }
};

module.exports = Service;`
  },

  // Update obituaryModel.js to include getAllActive
  {
    path: 'models/obituaryModel.js',
    content: `const db = require('../config/db');

const Obituary = {
    async getAll() {
        const [rows] = await db.query('SELECT * FROM obituaries ORDER BY created_at DESC');
        return rows;
    },

    async getAllActive() {
        const [rows] = await db.query('SELECT * FROM obituaries WHERE is_active = TRUE AND is_published = TRUE ORDER BY created_at DESC');
        return rows;
    },

    async getById(id) {
        const [rows] = await db.query('SELECT * FROM obituaries WHERE id = ?', [id]);
        return rows[0];
    },

    async create(data) {
        const { name, photo, birth_date, death_date, description, place_of_birth, place_of_death, funeral_date, funeral_venue, survived_by, achievements, is_published, is_active } = data;
        const [result] = await db.query(
            'INSERT INTO obituaries (name, photo, birth_date, death_date, description, place_of_birth, place_of_death, funeral_date, funeral_venue, survived_by, achievements, is_published, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [name, photo || null, birth_date || null, death_date || null, description || null, place_of_birth || null, place_of_death || null, funeral_date || null, funeral_venue || null, survived_by || null, achievements || null, is_published !== false, is_active !== false]
        );
        return result.insertId;
    },

    async update(id, data) {
        const { name, photo, birth_date, death_date, description, place_of_birth, place_of_death, funeral_date, funeral_venue, survived_by, achievements, is_published, is_active } = data;
        const [result] = await db.query(
            'UPDATE obituaries SET name = ?, photo = ?, birth_date = ?, death_date = ?, description = ?, place_of_birth = ?, place_of_death = ?, funeral_date = ?, funeral_venue = ?, survived_by = ?, achievements = ?, is_published = ?, is_active = ? WHERE id = ?',
            [name, photo || null, birth_date || null, death_date || null, description || null, place_of_birth || null, place_of_death || null, funeral_date || null, funeral_venue || null, survived_by || null, achievements || null, is_published !== false, is_active !== false, id]
        );
        return result.affectedRows;
    },

    async delete(id) {
        const [result] = await db.query('DELETE FROM obituaries WHERE id = ?', [id]);
        return result.affectedRows;
    }
};

module.exports = Obituary;`
  },

  // Update faqCategoryModel.js – already has is_active, but ensure getAllActive exists
  {
    path: 'models/faqCategoryModel.js',
    content: `const db = require('../config/db');

const FaqCategory = {
    async getAllActive() {
        const [rows] = await db.query('SELECT * FROM faq_categories WHERE is_active = TRUE ORDER BY display_order ASC');
        return rows;
    },

    async getAll() {
        const [rows] = await db.query('SELECT * FROM faq_categories ORDER BY display_order ASC');
        return rows;
    },

    async getById(id) {
        const [rows] = await db.query('SELECT * FROM faq_categories WHERE id = ?', [id]);
        return rows[0];
    },

    async create(data) {
        const { name, description, icon, display_order, is_active } = data;
        const [result] = await db.query(
            'INSERT INTO faq_categories (name, description, icon, display_order, is_active) VALUES (?, ?, ?, ?, ?)',
            [name, description || null, icon || null, display_order || 0, is_active !== false]
        );
        return result.insertId;
    },

    async update(id, data) {
        const { name, description, icon, display_order, is_active } = data;
        await db.query(
            'UPDATE faq_categories SET name = ?, description = ?, icon = ?, display_order = ?, is_active = ? WHERE id = ?',
            [name, description || null, icon || null, display_order || 0, is_active !== false, id]
        );
    },

    async delete(id) {
        await db.query('DELETE FROM faq_categories WHERE id = ?', [id]);
    }
};

module.exports = FaqCategory;`
  },

  // Update faqQuestionModel.js – ensure getAllActive etc.
  {
    path: 'models/faqQuestionModel.js',
    content: `const db = require('../config/db');

const FaqQuestion = {
    async getByCategory(categoryId) {
        const [rows] = await db.query(
            'SELECT * FROM faq_questions WHERE category_id = ? AND is_active = TRUE ORDER BY display_order ASC',
            [categoryId]
        );
        return rows;
    },

    async getById(id) {
        const [rows] = await db.query('SELECT * FROM faq_questions WHERE id = ?', [id]);
        return rows[0];
    },

    async getAll() {
        const [rows] = await db.query(\`
            SELECT q.*, c.name as category_name 
            FROM faq_questions q
            JOIN faq_categories c ON q.category_id = c.id
            ORDER BY c.display_order, q.display_order
        \`);
        return rows;
    },

    async create(data) {
        const { category_id, question, answer, display_order, is_active } = data;
        const [result] = await db.query(
            'INSERT INTO faq_questions (category_id, question, answer, display_order, is_active) VALUES (?, ?, ?, ?, ?)',
            [category_id, question, answer, display_order || 0, is_active !== false]
        );
        return result.insertId;
    },

    async update(id, data) {
        const { category_id, question, answer, display_order, is_active } = data;
        await db.query(
            'UPDATE faq_questions SET category_id = ?, question = ?, answer = ?, display_order = ?, is_active = ? WHERE id = ?',
            [category_id, question, answer, display_order || 0, is_active !== false, id]
        );
    },

    async delete(id) {
        await db.query('DELETE FROM faq_questions WHERE id = ?', [id]);
    }
};

module.exports = FaqQuestion;`
  },

  // Update publicController.js to filter by is_active
  {
    path: 'controllers/publicController.js',
    content: `const Service = require('../models/serviceModel');
const Obituary = require('../models/obituaryModel');
const Testimonial = require('../models/testimonialModel');
const Contact = require('../models/contactModel');
const Setting = require('../models/settingModel');
const FaqCategory = require('../models/faqCategoryModel');
const FaqQuestion = require('../models/faqQuestionModel');
const { validationResult } = require('express-validator');

// Services
exports.getServices = async (req, res) => {
    try {
        const services = await Service.getAllActive();
        res.json(services);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getServiceById = async (req, res) => {
    try {
        const service = await Service.getById(req.params.id);
        if (!service || !service.is_active) {
            return res.status(404).json({ message: 'Service not found' });
        }
        res.json(service);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Obituaries
exports.getObituaries = async (req, res) => {
    try {
        const obituaries = await Obituary.getAllActive();
        res.json(obituaries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getObituaryById = async (req, res) => {
    try {
        const obituary = await Obituary.getById(req.params.id);
        if (!obituary || !obituary.is_active || !obituary.is_published) {
            return res.status(404).json({ message: 'Obituary not found' });
        }
        res.json(obituary);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Testimonials
exports.getTestimonials = async (req, res) => {
    try {
        const testimonials = await Testimonial.getAllActive();
        res.json(testimonials);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Contact
exports.submitContact = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { name, email, phone, subject, message } = req.body;
        const id = await Contact.create({ name, email, phone, subject, message });
        res.status(201).json({ message: 'Message sent successfully', id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Settings
exports.getSettings = async (req, res) => {
    try {
        const settings = await Setting.getAll();
        res.json(settings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// FAQ (public)
exports.getFaqCategories = async (req, res) => {
    try {
        const categories = await FaqCategory.getAllActive();
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getQuestionsByCategory = async (req, res) => {
    const { categoryId } = req.params;
    try {
        const category = await FaqCategory.getById(categoryId);
        if (!category || !category.is_active) {
            return res.status(404).json({ message: 'Category not found' });
        }
        const questions = await FaqQuestion.getByCategory(categoryId);
        res.json({ category, questions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getQuestionById = async (req, res) => {
    const { id } = req.params;
    try {
        const question = await FaqQuestion.getById(id);
        if (!question || !question.is_active) {
            return res.status(404).json({ message: 'Question not found' });
        }
        res.json(question);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};`
  },

  // Update adminController.js to include updateTestimonial
  {
    path: 'controllers/adminController.js',
    content: `const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

const User = require('../models/userModel');
const Service = require('../models/serviceModel');
const Obituary = require('../models/obituaryModel');
const Testimonial = require('../models/testimonialModel');
const Contact = require('../models/contactModel');
const Setting = require('../models/settingModel');

exports.login = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Service CRUD ---
exports.getServices = async (req, res) => {
    try {
        const services = await Service.getAll();
        res.json(services);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createService = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        const id = await Service.create(req.body);
        res.status(201).json({ message: 'Service created', id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateService = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        const affected = await Service.update(req.params.id, req.body);
        if (affected === 0) return res.status(404).json({ message: 'Service not found' });
        res.json({ message: 'Service updated' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteService = async (req, res) => {
    try {
        const affected = await Service.delete(req.params.id);
        if (affected === 0) return res.status(404).json({ message: 'Service not found' });
        res.json({ message: 'Service deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Obituary CRUD ---
exports.getObituaries = async (req, res) => {
    try {
        const obituaries = await Obituary.getAll();
        res.json(obituaries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createObituary = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        const id = await Obituary.create(req.body);
        res.status(201).json({ message: 'Obituary created', id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateObituary = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        const affected = await Obituary.update(req.params.id, req.body);
        if (affected === 0) return res.status(404).json({ message: 'Obituary not found' });
        res.json({ message: 'Obituary updated' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteObituary = async (req, res) => {
    try {
        const affected = await Obituary.delete(req.params.id);
        if (affected === 0) return res.status(404).json({ message: 'Obituary not found' });
        res.json({ message: 'Obituary deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Testimonials CRUD ---
exports.getTestimonials = async (req, res) => {
    try {
        const testimonials = await Testimonial.getAll();
        res.json(testimonials);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createTestimonial = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        const id = await Testimonial.create(req.body);
        res.status(201).json({ message: 'Testimonial created', id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateTestimonial = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        const affected = await Testimonial.update(req.params.id, req.body);
        if (affected === 0) return res.status(404).json({ message: 'Testimonial not found' });
        res.json({ message: 'Testimonial updated' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteTestimonial = async (req, res) => {
    try {
        const affected = await Testimonial.delete(req.params.id);
        if (affected === 0) return res.status(404).json({ message: 'Testimonial not found' });
        res.json({ message: 'Testimonial deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Contact Messages ---
exports.getMessages = async (req, res) => {
    try {
        const messages = await Contact.getAll();
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteMessage = async (req, res) => {
    try {
        const affected = await Contact.delete(req.params.id);
        if (affected === 0) return res.status(404).json({ message: 'Message not found' });
        res.json({ message: 'Message deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Settings ---
exports.getSettings = async (req, res) => {
    try {
        const settings = await Setting.getAll();
        res.json(settings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateSettings = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        await Setting.update(req.body);
        res.json({ message: 'Settings updated' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};`
  },

  // Update adminRoutes.js to include PUT for testimonials
  {
    path: 'routes/adminRoutes.js',
    content: `const express = require('express');
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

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

module.exports = router;`
  },

  // Optional: Add contactModel to include phone/subject if not already
  {
    path: 'models/contactModel.js',
    content: `const db = require('../config/db');

const Contact = {
    async create(data) {
        const { name, email, phone, subject, message } = data;
        const [result] = await db.query(
            'INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
            [name, email, phone || null, subject || null, message]
        );
        return result.insertId;
    },
    async getAll() {
        const [rows] = await db.query('SELECT * FROM contact_messages ORDER BY created_at DESC');
        return rows;
    },
    async delete(id) {
        const [result] = await db.query('DELETE FROM contact_messages WHERE id = ?', [id]);
        return result.affectedRows;
    }
};

module.exports = Contact;`
  },

  // Ensure publicRoutes.js includes FAQ routes
  {
    path: 'routes/publicRoutes.js',
    content: `const express = require('express');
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

module.exports = router;`
  }
];

// ============================================
// Write files
// ============================================
console.log('Updating backend files...');
files.forEach(file => {
  const fullPath = path.join(process.cwd(), file.path);
  ensureDir(fullPath);
  fs.writeFileSync(fullPath, file.content);
  console.log(`  Updated: ${file.path}`);
});

console.log('\n✅ Backend update complete!');
console.log('\n📦 Next steps:');
console.log('1. Run SQL to add is_active columns (if not already done):');
console.log(`
   -- Add is_active to services
   ALTER TABLE services ADD COLUMN is_active BOOLEAN DEFAULT TRUE AFTER image;

   -- Add is_active to obituaries
   ALTER TABLE obituaries ADD COLUMN is_active BOOLEAN DEFAULT TRUE AFTER description;

   -- Add is_active to testimonials
   ALTER TABLE testimonials ADD COLUMN is_active BOOLEAN DEFAULT TRUE AFTER message;
`);
console.log('2. Restart your backend server: npm run dev\n');