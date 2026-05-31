import { Response } from 'express';
import { Notification } from '../models';
import { AuthRequest } from '../middleware/auth';

export const getMyNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const notifications = await Notification.findAll({
      where: { userId: req.user!.id },
      order: [['createdAt', 'DESC']],
      limit: 20,
    });
    res.json({ notifications });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error fetching notifications.' });
  }
};

export const markAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findOne({
      where: { id, userId: req.user!.id },
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found.' });
    }

    await notification.update({ isRead: true });
    res.json({ message: 'Notification marked as read.', notification });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error updating notification status.' });
  }
};

export const markAllAsRead = async (req: AuthRequest, res: Response) => {
  try {
    await Notification.update(
      { isRead: true },
      { where: { userId: req.user!.id, isRead: false } }
    );
    res.json({ message: 'All notifications marked as read.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error marking all notifications as read.' });
  }
};
