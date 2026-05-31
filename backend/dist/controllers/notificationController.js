"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.markAllAsRead = exports.markAsRead = exports.getMyNotifications = void 0;
const models_1 = require("../models");
const getMyNotifications = async (req, res) => {
    try {
        const notifications = await models_1.Notification.findAll({
            where: { userId: req.user.id },
            order: [['createdAt', 'DESC']],
            limit: 20,
        });
        res.json({ notifications });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error fetching notifications.' });
    }
};
exports.getMyNotifications = getMyNotifications;
const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const notification = await models_1.Notification.findOne({
            where: { id, userId: req.user.id },
        });
        if (!notification) {
            return res.status(404).json({ error: 'Notification not found.' });
        }
        await notification.update({ isRead: true });
        res.json({ message: 'Notification marked as read.', notification });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error updating notification status.' });
    }
};
exports.markAsRead = markAsRead;
const markAllAsRead = async (req, res) => {
    try {
        await models_1.Notification.update({ isRead: true }, { where: { userId: req.user.id, isRead: false } });
        res.json({ message: 'All notifications marked as read.' });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error marking all notifications as read.' });
    }
};
exports.markAllAsRead = markAllAsRead;
