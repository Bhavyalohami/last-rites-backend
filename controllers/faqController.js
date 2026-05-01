const FaqCategory = require('../models/faqCategoryModel');
const FaqQuestion = require('../models/faqQuestionModel');
const {
    fallbackFaqCategories,
    fallbackFaqQuestions,
    isDatabaseConnectionError
} = require('../data/fallbackData');

exports.getCategories = async (req, res) => {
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
        if (!category) {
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
        if (!question) {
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
