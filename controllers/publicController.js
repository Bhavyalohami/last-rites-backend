const Service = require('../models/serviceModel');
const Obituary = require('../models/obituaryModel');
const Testimonial = require('../models/testimonialModel');
const Contact = require('../models/contactModel');
const Setting = require('../models/settingModel');
const FaqCategory = require('../models/faqCategoryModel');
const FaqQuestion = require('../models/faqQuestionModel');
const { validationResult } = require('express-validator');
const {
    fallbackSettings,
    fallbackServices,
    fallbackObituaries,
    fallbackTestimonials,
    fallbackFaqCategories,
    fallbackFaqQuestions,
    isDatabaseConnectionError
} = require('../data/fallbackData');

// Services
exports.getServices = async (req, res) => {
    try {
        const services = await Service.getAllActive();
        res.json(services);
    } catch (error) {
        if (isDatabaseConnectionError(error)) return res.json(fallbackServices);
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
        if (isDatabaseConnectionError(error)) {
            const service = fallbackServices.find((item) => item.id === Number(req.params.id));
            if (!service) return res.status(404).json({ message: 'Service not found' });
            return res.json(service);
        }
        res.status(500).json({ message: error.message });
    }
};

// Obituaries
exports.getObituaries = async (req, res) => {
    try {
        const obituaries = await Obituary.getAllActive();
        res.json(obituaries);
    } catch (error) {
        if (isDatabaseConnectionError(error)) return res.json(fallbackObituaries);
        res.status(500).json({ message: error.message });
    }
};

exports.getObituaryById = async (req, res) => {
    try {
        const obituary = await Obituary.getById(req.params.id);
        if (!obituary || !obituary.is_active) {
            return res.status(404).json({ message: 'Obituary not found' });
        }
        res.json(obituary);
    } catch (error) {
        if (isDatabaseConnectionError(error)) {
            const obituary = fallbackObituaries.find((item) => item.id === Number(req.params.id));
            if (!obituary) return res.status(404).json({ message: 'Obituary not found' });
            return res.json(obituary);
        }
        res.status(500).json({ message: error.message });
    }
};

// Testimonials
exports.getTestimonials = async (req, res) => {
    try {
        const testimonials = await Testimonial.getAllActive();
        res.json(testimonials);
    } catch (error) {
        if (isDatabaseConnectionError(error)) return res.json(fallbackTestimonials);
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
        if (isDatabaseConnectionError(error)) return res.json(fallbackSettings);
        res.status(500).json({ message: error.message });
    }
};

// FAQ (public)
exports.getFaqCategories = async (req, res) => {
    try {
        const categories = await FaqCategory.getAllActive();
        res.json(categories);
    } catch (error) {
        if (isDatabaseConnectionError(error)) return res.json(fallbackFaqCategories);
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
        if (isDatabaseConnectionError(error)) {
            const category = fallbackFaqCategories.find((item) => item.id === Number(categoryId));
            if (!category) return res.status(404).json({ message: 'Category not found' });
            const questions = fallbackFaqQuestions.filter((item) => item.category_id === Number(categoryId));
            return res.json({ category, questions });
        }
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
        if (isDatabaseConnectionError(error)) {
            const question = fallbackFaqQuestions.find((item) => item.id === Number(id));
            if (!question) return res.status(404).json({ message: 'Question not found' });
            return res.json(question);
        }
        res.status(500).json({ message: error.message });
    }
};
