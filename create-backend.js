const fs = require('fs');
const path = require('path');

// Define the folder structure and file contents
const files = [
  {
    path: 'config/db.js',
    content: `const mysql = require('mysql2');

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'last_rites',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool.promise();`
  },
  {
    path: 'controllers/publicController.js',
    content: `const Service = require('../models/serviceModel');
const Obituary = require('../models/obituaryModel');
const Testimonial = require('../models/testimonialModel');
const Contact = require('../models/contactModel');
const Setting = require('../models/settingModel');
const { validationResult } = require('express-validator');

exports.getServices = async (req, res) => {
    try {
        const services = await Service.getAll();
        res.json(services);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getServiceById = async (req, res) => {
    try {
        const service = await Service.getById(req.params.id);
        if (!service) return res.status(404).json({ message: 'Service not found' });
        res.json(service);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getObituaries = async (req, res) => {
    try {
        const obituaries = await Obituary.getAll();
        res.json(obituaries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getObituaryById = async (req, res) => {
    try {
        const obituary = await Obituary.getById(req.params.id);
        if (!obituary) return res.status(404).json({ message: 'Obituary not found' });
        res.json(obituary);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getTestimonials = async (req, res) => {
    try {
        const testimonials = await Testimonial.getAll();
        res.json(testimonials);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.submitContact = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { name, email, message } = req.body;
        const id = await Contact.create({ name, email, message });
        res.status(201).json({ message: 'Message sent successfully', id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getSettings = async (req, res) => {
    try {
        const settings = await Setting.getAll();
        res.json(settings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};`
  },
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

        res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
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

// --- Testimonials ---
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
  {
    path: 'middleware/authMiddleware.js',
    content: `const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

module.exports = authMiddleware;`
  },
  {
    path: 'models/userModel.js',
    content: `const db = require('../config/db');

const User = {
    async findByEmail(email) {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0];
    }
};

module.exports = User;`
  },
  {
    path: 'models/serviceModel.js',
    content: `const db = require('../config/db');

const Service = {
    async getAll() {
        const [rows] = await db.query('SELECT * FROM services ORDER BY created_at DESC');
        return rows;
    },
    async getById(id) {
        const [rows] = await db.query('SELECT * FROM services WHERE id = ?', [id]);
        return rows[0];
    },
    async create(serviceData) {
        const { title, description, price, image } = serviceData;
        const [result] = await db.query(
            'INSERT INTO services (title, description, price, image) VALUES (?, ?, ?, ?)',
            [title, description, price, image]
        );
        return result.insertId;
    },
    async update(id, serviceData) {
        const { title, description, price, image } = serviceData;
        const [result] = await db.query(
            'UPDATE services SET title = ?, description = ?, price = ?, image = ? WHERE id = ?',
            [title, description, price, image, id]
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
  {
    path: 'models/obituaryModel.js',
    content: `const db = require('../config/db');

const Obituary = {
    async getAll() {
        const [rows] = await db.query('SELECT * FROM obituaries ORDER BY created_at DESC');
        return rows;
    },
    async getById(id) {
        const [rows] = await db.query('SELECT * FROM obituaries WHERE id = ?', [id]);
        return rows[0];
    },
    async create(data) {
        const { name, photo, birth_date, death_date, description } = data;
        const [result] = await db.query(
            'INSERT INTO obituaries (name, photo, birth_date, death_date, description) VALUES (?, ?, ?, ?, ?)',
            [name, photo, birth_date, death_date, description]
        );
        return result.insertId;
    },
    async update(id, data) {
        const { name, photo, birth_date, death_date, description } = data;
        const [result] = await db.query(
            'UPDATE obituaries SET name = ?, photo = ?, birth_date = ?, death_date = ?, description = ? WHERE id = ?',
            [name, photo, birth_date, death_date, description, id]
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
  {
    path: 'models/testimonialModel.js',
    content: `const db = require('../config/db');

const Testimonial = {
    async getAll() {
        const [rows] = await db.query('SELECT * FROM testimonials ORDER BY created_at DESC');
        return rows;
    },
    async create(data) {
        const { name, message } = data;
        const [result] = await db.query(
            'INSERT INTO testimonials (name, message) VALUES (?, ?)',
            [name, message]
        );
        return result.insertId;
    },
    async delete(id) {
        const [result] = await db.query('DELETE FROM testimonials WHERE id = ?', [id]);
        return result.affectedRows;
    }
};

module.exports = Testimonial;`
  },
  {
    path: 'models/contactModel.js',
    content: `const db = require('../config/db');

const Contact = {
    async create(data) {
        const { name, email, message } = data;
        const [result] = await db.query(
            'INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)',
            [name, email, message]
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
  {
    path: 'models/settingModel.js',
    content: `const db = require('../config/db');

const Setting = {
    async getAll() {
        const [rows] = await db.query('SELECT setting_key, setting_value FROM settings');
        return rows.reduce((acc, row) => {
            acc[row.setting_key] = row.setting_value;
            return acc;
        }, {});
    },
    async update(settingsObj) {
        for (const [key, value] of Object.entries(settingsObj)) {
            await db.query(
                'INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?',
                [key, value, value]
            );
        }
        return true;
    }
};

module.exports = Setting;`
  },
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

module.exports = router;`
  },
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

router.get('/testimonials', adminController.getTestimonials);
router.post(
    '/testimonials',
    [
        body('name').notEmpty().withMessage('Name required'),
        body('message').notEmpty().withMessage('Message required')
    ],
    adminController.createTestimonial
);
router.delete('/testimonials/:id', adminController.deleteTestimonial);

router.get('/messages', adminController.getMessages);
router.delete('/messages/:id', adminController.deleteMessage);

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
  {
    path: 'server.js',
    content: `require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');

app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(\`Server running on port \${PORT}\`);
});`
  },
  {
    path: '.env',
    content: `PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=last_rites
JWT_SECRET=your_super_secret_key_change_this`
  },
  {
    path: 'package.json',
    content: `{
  "name": "last-rites-backend",
  "version": "1.0.0",
  "description": "Backend for Last Rites website",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.0.3",
    "express": "^4.18.2",
    "express-validator": "^6.15.0",
    "jsonwebtoken": "^9.0.0",
    "mysql2": "^3.2.0"
  },
  "devDependencies": {
    "nodemon": "^2.0.22"
  }
}`
  }
];

// Function to create directories and files
function createBackend() {
  files.forEach(file => {
    const fullPath = path.join(process.cwd(), file.path);
    const dir = path.dirname(fullPath);

    // Create directory if it doesn't exist
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(`Created directory: ${dir}`);
    }

    // Write file
    fs.writeFileSync(fullPath, file.content);
    console.log(`Created file: ${file.path}`);
  });

  console.log('\n✅ Backend structure created successfully!');
  console.log('\nNext steps:');
  console.log('1. Run: npm install');
  console.log('2. Update .env with your MySQL password and JWT secret');
  console.log('3. Create the database and tables (see SQL in blueprint)');
  console.log('4. Run: npm run dev');
}

// Run the script
createBackend();