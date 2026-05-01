const Conversation = require('../models/conversationModel');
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
};