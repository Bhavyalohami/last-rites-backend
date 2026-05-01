const FaqCategory = require('../models/faqCategoryModel');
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
};