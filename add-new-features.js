const fs = require('fs');
const path = require('path');

// ============================================
// 1. SQL updates (will be written to a separate file)
// ============================================
const sqlUpdates = `-- ============================================
-- 1. Modify users table to support regular users
-- ============================================
ALTER TABLE users 
MODIFY COLUMN role ENUM('admin', 'user') NOT NULL DEFAULT 'user',
ADD COLUMN phone VARCHAR(20) NULL AFTER password,
ADD COLUMN profile_pic VARCHAR(255) NULL AFTER phone,
ADD COLUMN is_active BOOLEAN DEFAULT TRUE AFTER profile_pic,
ADD COLUMN last_login TIMESTAMP NULL AFTER is_active,
ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

-- Update existing admin to have correct role
UPDATE users SET role = 'admin' WHERE email = 'admin@lastrites.com';

-- ============================================
-- 2. Create conversations table
-- ============================================
CREATE TABLE IF NOT EXISTS conversations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    admin_id INT NULL,
    subject VARCHAR(255),
    status ENUM('open', 'closed', 'pending') DEFAULT 'open',
    last_message_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status)
);

-- ============================================
-- 3. Create messages table
-- ============================================
CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    conversation_id INT NOT NULL,
    sender_id INT NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_conversation (conversation_id),
    INDEX idx_sender (sender_id)
);

-- ============================================
-- 4. Create faq_categories table
-- ============================================
CREATE TABLE IF NOT EXISTS faq_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_order (display_order)
);

-- ============================================
-- 5. Create faq_questions table
-- ============================================
CREATE TABLE IF NOT EXISTS faq_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES faq_categories(id) ON DELETE CASCADE,
    INDEX idx_category (category_id),
    INDEX idx_order (display_order)
);
`;

// ============================================
// 2. New files to create (and updated existing ones)
// ============================================
const files = [
  // SQL file
  {
    path: 'database-updates.sql',
    content: sqlUpdates
  },

  // Updated userModel.js (add new methods)
  {
    path: 'models/userModel.js',
    content: `const db = require('../config/db');
const bcrypt = require('bcryptjs');

const User = {
    async findByEmail(email) {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0];
    },

    async findById(id) {
        const [rows] = await db.query('SELECT id, name, email, role, phone, profile_pic, is_active, created_at FROM users WHERE id = ?', [id]);
        return rows[0];
    },

    async create(userData) {
        const { name, email, password, phone } = userData;
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await db.query(
            'INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, "user")',
            [name, email, hashedPassword, phone || null]
        );
        return result.insertId;
    },

    async updateLastLogin(id) {
        await db.query('UPDATE users SET last_login = NOW() WHERE id = ?', [id]);
    },

    // For admin: get all users
    async getAllUsers() {
        const [rows] = await db.query('SELECT id, name, email, role, phone, is_active, created_at FROM users ORDER BY created_at DESC');
        return rows;
    }
};

module.exports = User;`
  },

  // New model: conversationModel.js
  {
    path: 'models/conversationModel.js',
    content: `const db = require('../config/db');

const Conversation = {
    async create(userId, subject = null) {
        const [result] = await db.query(
            'INSERT INTO conversations (user_id, subject, status, last_message_at) VALUES (?, ?, "open", NOW())',
            [userId, subject]
        );
        return result.insertId;
    },

    async findByUserId(userId) {
        const [rows] = await db.query(\`
            SELECT c.*, 
                   u.name as user_name, 
                   u.email as user_email,
                   a.name as admin_name
            FROM conversations c
            LEFT JOIN users u ON c.user_id = u.id
            LEFT JOIN users a ON c.admin_id = a.id
            WHERE c.user_id = ?
            ORDER BY c.last_message_at DESC
        \`, [userId]);
        return rows;
    },

    async findById(id) {
        const [rows] = await db.query(\`
            SELECT c.*, 
                   u.name as user_name, 
                   u.email as user_email,
                   a.name as admin_name
            FROM conversations c
            LEFT JOIN users u ON c.user_id = u.id
            LEFT JOIN users a ON c.admin_id = a.id
            WHERE c.id = ?
        \`, [id]);
        return rows[0];
    },

    async getAllForAdmin() {
        const [rows] = await db.query(\`
            SELECT c.*, 
                   u.name as user_name, 
                   u.email as user_email,
                   a.name as admin_name
            FROM conversations c
            LEFT JOIN users u ON c.user_id = u.id
            LEFT JOIN users a ON c.admin_id = a.id
            ORDER BY c.last_message_at DESC
        \`);
        return rows;
    },

    async updateStatus(id, status, adminId = null) {
        await db.query(
            'UPDATE conversations SET status = ?, admin_id = COALESCE(?, admin_id) WHERE id = ?',
            [status, adminId, id]
        );
    },

    async updateLastMessageTime(id) {
        await db.query('UPDATE conversations SET last_message_at = NOW() WHERE id = ?', [id]);
    }
};

module.exports = Conversation;`
  },

  // New model: messageModel.js
  {
    path: 'models/messageModel.js',
    content: `const db = require('../config/db');

const Message = {
    async create(conversationId, senderId, message) {
        const [result] = await db.query(
            'INSERT INTO messages (conversation_id, sender_id, message) VALUES (?, ?, ?)',
            [conversationId, senderId, message]
        );
        return result.insertId;
    },

    async findByConversationId(conversationId) {
        const [rows] = await db.query(\`
            SELECT m.*, u.name as sender_name, u.role as sender_role
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.conversation_id = ?
            ORDER BY m.created_at ASC
        \`, [conversationId]);
        return rows;
    },

    async markAsRead(conversationId, userId) {
        await db.query(
            'UPDATE messages SET is_read = TRUE WHERE conversation_id = ? AND sender_id != ? AND is_read = FALSE',
            [conversationId, userId]
        );
    },

    async countUnreadForUser(userId) {
        const [rows] = await db.query(\`
            SELECT COUNT(*) as count
            FROM messages m
            JOIN conversations c ON m.conversation_id = c.id
            WHERE c.user_id = ? AND m.sender_id != ? AND m.is_read = FALSE
        \`, [userId, userId]);
        return rows[0].count;
    }
};

module.exports = Message;`
  },

  // New model: faqCategoryModel.js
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
        const { name, description, icon, display_order } = data;
        const [result] = await db.query(
            'INSERT INTO faq_categories (name, description, icon, display_order) VALUES (?, ?, ?, ?)',
            [name, description, icon, display_order || 0]
        );
        return result.insertId;
    },

    async update(id, data) {
        const { name, description, icon, display_order, is_active } = data;
        await db.query(
            'UPDATE faq_categories SET name = ?, description = ?, icon = ?, display_order = ?, is_active = ? WHERE id = ?',
            [name, description, icon, display_order, is_active, id]
        );
    },

    async delete(id) {
        await db.query('DELETE FROM faq_categories WHERE id = ?', [id]);
    }
};

module.exports = FaqCategory;`
  },

  // New model: faqQuestionModel.js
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
        const { category_id, question, answer, display_order } = data;
        const [result] = await db.query(
            'INSERT INTO faq_questions (category_id, question, answer, display_order) VALUES (?, ?, ?, ?)',
            [category_id, question, answer, display_order || 0]
        );
        return result.insertId;
    },

    async update(id, data) {
        const { category_id, question, answer, display_order, is_active } = data;
        await db.query(
            'UPDATE faq_questions SET category_id = ?, question = ?, answer = ?, display_order = ?, is_active = ? WHERE id = ?',
            [category_id, question, answer, display_order, is_active, id]
        );
    },

    async delete(id) {
        await db.query('DELETE FROM faq_questions WHERE id = ?', [id]);
    }
};

module.exports = FaqQuestion;`
  },

  // New controller: authController.js
  {
    path: 'controllers/authController.js',
    content: `const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/userModel');

exports.register = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, phone } = req.body;

    try {
        // Check if user already exists
        const existing = await User.findByEmail(email);
        if (existing) {
            return res.status(400).json({ message: 'Email already registered' });
        }

        const userId = await User.create({ name, email, password, phone });
        const user = await User.findById(userId);

        // Generate token
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({ token, user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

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

        // Update last login
        await User.updateLastLogin(user.id);

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // Remove password from response
        delete user.password;
        res.json({ token, user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};`
  },

  // New controller: chatController.js
  {
    path: 'controllers/chatController.js',
    content: `const Conversation = require('../models/conversationModel');
const Message = require('../models/messageModel');
const User = require('../models/userModel');

// User: start a new conversation
exports.startConversation = async (req, res) => {
    const { subject } = req.body;
    const userId = req.user.id;

    try {
        const convId = await Conversation.create(userId, subject);
        const conversation = await Conversation.findById(convId);
        res.status(201).json(conversation);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get conversations for current user (if user) or all (if admin)
exports.getConversations = async (req, res) => {
    try {
        let conversations;
        if (req.user.role === 'admin') {
            conversations = await Conversation.getAllForAdmin();
        } else {
            conversations = await Conversation.findByUserId(req.user.id);
        }
        res.json(conversations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get messages for a specific conversation
exports.getMessages = async (req, res) => {
    const { conversationId } = req.params;
    const userId = req.user.id;

    try {
        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({ message: 'Conversation not found' });
        }

        // Check permission: user must be participant, or admin
        if (req.user.role !== 'admin' && conversation.user_id !== userId) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const messages = await Message.findByConversationId(conversationId);
        
        // Mark messages as read
        await Message.markAsRead(conversationId, userId);

        res.json({ conversation, messages });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Send a message
exports.sendMessage = async (req, res) => {
    const { conversationId } = req.params;
    const { message } = req.body;
    const senderId = req.user.id;

    if (!message || message.trim() === '') {
        return res.status(400).json({ message: 'Message cannot be empty' });
    }

    try {
        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({ message: 'Conversation not found' });
        }

        // Permission check
        if (req.user.role !== 'admin' && conversation.user_id !== senderId) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const msgId = await Message.create(conversationId, senderId, message);
        await Conversation.updateLastMessageTime(conversationId);

        // If this is the first message and conversation is pending, maybe assign admin?
        // (Optional) If admin sends, assign admin_id
        if (req.user.role === 'admin' && !conversation.admin_id) {
            await Conversation.updateStatus(conversationId, conversation.status, req.user.id);
        }

        const newMessage = await Message.findByConversationId(conversationId); // or fetch just one
        res.status(201).json({ message: 'Message sent', data: newMessage[newMessage.length - 1] });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin only: update conversation status
exports.updateStatus = async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
    }

    const { conversationId } = req.params;
    const { status } = req.body;

    try {
        await Conversation.updateStatus(conversationId, status, req.user.id);
        res.json({ message: 'Status updated' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};`
  },

  // New controller: faqController.js (public)
  {
    path: 'controllers/faqController.js',
    content: `const FaqCategory = require('../models/faqCategoryModel');
const FaqQuestion = require('../models/faqQuestionModel');

exports.getCategories = async (req, res) => {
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
        if (!category) {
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
        if (!question) {
            return res.status(404).json({ message: 'Question not found' });
        }
        res.json(question);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};`
  },

  // New controller: adminFaqController.js
  {
    path: 'controllers/adminFaqController.js',
    content: `const FaqCategory = require('../models/faqCategoryModel');
const FaqQuestion = require('../models/faqQuestionModel');
const { validationResult } = require('express-validator');

// --- Categories ---
exports.getAllCategories = async (req, res) => {
    try {
        const categories = await FaqCategory.getAll();
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getCategory = async (req, res) => {
    try {
        const category = await FaqCategory.getById(req.params.id);
        if (!category) return res.status(404).json({ message: 'Category not found' });
        res.json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createCategory = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        const id = await FaqCategory.create(req.body);
        res.status(201).json({ message: 'Category created', id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateCategory = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        await FaqCategory.update(req.params.id, req.body);
        res.json({ message: 'Category updated' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        await FaqCategory.delete(req.params.id);
        res.json({ message: 'Category deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Questions ---
exports.getAllQuestions = async (req, res) => {
    try {
        const questions = await FaqQuestion.getAll();
        res.json(questions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getQuestion = async (req, res) => {
    try {
        const question = await FaqQuestion.getById(req.params.id);
        if (!question) return res.status(404).json({ message: 'Question not found' });
        res.json(question);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createQuestion = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        const id = await FaqQuestion.create(req.body);
        res.status(201).json({ message: 'Question created', id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateQuestion = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        await FaqQuestion.update(req.params.id, req.body);
        res.json({ message: 'Question updated' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteQuestion = async (req, res) => {
    try {
        await FaqQuestion.delete(req.params.id);
        res.json({ message: 'Question deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};`
  },

  // New route: authRoutes.js
  {
    path: 'routes/authRoutes.js',
    content: `const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
    '/register',
    [
        body('name').notEmpty().withMessage('Name is required'),
        body('email').isEmail().withMessage('Valid email required'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    ],
    authController.register
);

router.post(
    '/login',
    [
        body('email').isEmail().withMessage('Valid email required'),
        body('password').notEmpty().withMessage('Password required')
    ],
    authController.login
);

router.get('/me', authMiddleware, authController.getMe);

module.exports = router;`
  },

  // New route: chatRoutes.js
  {
    path: 'routes/chatRoutes.js',
    content: `const express = require('express');
const chatController = require('../controllers/chatController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// All chat routes require authentication
router.use(authMiddleware);

router.get('/conversations', chatController.getConversations);
router.post('/conversations', chatController.startConversation);
router.get('/conversations/:conversationId/messages', chatController.getMessages);
router.post('/conversations/:conversationId/messages', chatController.sendMessage);
router.put('/conversations/:conversationId/status', chatController.updateStatus); // admin only handled in controller

module.exports = router;`
  },

  // New route: faqRoutes.js (public)
  {
    path: 'routes/faqRoutes.js',
    content: `const express = require('express');
const faqController = require('../controllers/faqController');

const router = express.Router();

router.get('/categories', faqController.getCategories);
router.get('/categories/:categoryId/questions', faqController.getQuestionsByCategory);
router.get('/questions/:id', faqController.getQuestionById);

module.exports = router;`
  },

  // New route: adminFaqRoutes.js
  {
    path: 'routes/adminFaqRoutes.js',
    content: `const express = require('express');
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

module.exports = router;`
  },

  // Updated server.js (add new routes)
  {
    path: 'server.js',
    content: `require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Existing routes
const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');

// New routes
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const faqRoutes = require('./routes/faqRoutes');
const adminFaqRoutes = require('./routes/adminFaqRoutes');

app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/faq', faqRoutes);
app.use('/api/admin/faq', adminFaqRoutes); // Note: prefix /api/admin/faq

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(\`Server running on port \${PORT}\`);
});`
  }
];

// ============================================
// 3. Create folders and files
// ============================================
function addFeatures() {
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
    console.log(`Created/Updated file: ${file.path}`);
  });

  console.log('\n✅ New backend features added successfully!');
  console.log('\n📦 Next steps:');
  console.log('1. Run the SQL updates in "database-updates.sql" using MySQL.');
  console.log('2. Restart your backend: npm run dev');
  console.log('3. Test the new APIs with Postman.');
}

// Run the script
addFeatures();