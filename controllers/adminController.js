const bcrypt = require('bcryptjs');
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

        if (user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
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

// exports.updateTestimonial = async (req, res) => {
//     const errors = validationResult(req);
//     if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

//     try {
//         const affected = await Testimonial.update(req.params.id, req.body);
//         if (affected === 0) return res.status(404).json({ message: 'Testimonial not found' });
//         res.json({ message: 'Testimonial updated' });
//     } catch (error) {
//         res.status(500).json({ message: error.message });
//     }
// };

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
};
