import Notification from '../models/Notification.js';

export const createNotification = async ({
  recipient,
  type,
  title,
  message,
  relatedEntity,
  entityModel,
  actionUrl,
}) => {
  try {
    const notification = await Notification.create({
      recipient,
      type,
      title,
      message,
      relatedEntity,
      entityModel,
      actionUrl,
    });
    return notification;
  } catch (error) {
    console.error('Notification creation error:', error.message);
  }
};

export const createBulkNotifications = async (notifications) => {
  try {
    return await Notification.insertMany(notifications);
  } catch (error) {
    console.error('Bulk notification error:', error.message);
  }
};

export const markAsRead = async (notificationId, userId) => {
  return Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { isRead: true },
    { new: true }
  );
};

export const markAllAsRead = async (userId) => {
  return Notification.updateMany(
    { recipient: userId, isRead: false },
    { isRead: true }
  );
};

export const getUnreadCount = async (userId) => {
  return Notification.countDocuments({ recipient: userId, isRead: false });
};
