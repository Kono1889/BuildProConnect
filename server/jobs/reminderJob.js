import cron from 'node-cron';
import Lead from '../models/Lead.js';
import User from '../models/User.js';
import { createNotification } from '../services/notificationService.js';
import { sendFollowUpReminderEmail } from '../services/emailService.js';

const startReminderJob = () => {
  // Run every day at 8:00 AM
  cron.schedule('0 8 * * *', async () => {
    console.log('Running follow-up reminder job...');

    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const leads = await Lead.find({
        nextFollowUp: { $gte: today, $lt: tomorrow },
        status: { $nin: ['closed', 'lost'] },
      }).populate('assignedTo', 'name email');

      for (const lead of leads) {
        // Create in-app notification
        await createNotification({
          recipient: lead.assignedTo._id,
          type: 'follow_up_reminder',
          title: 'Follow-Up Reminder',
          message: `You have a scheduled follow-up with ${lead.name} today.`,
          relatedEntity: lead._id,
          entityModel: 'Lead',
          actionUrl: `/dashboard/leads/${lead._id}`,
        });

        // Send email reminder
        try {
          await sendFollowUpReminderEmail(
            lead.assignedTo.email,
            lead.name,
            lead._id
          );
        } catch {
          // Non-blocking
        }
      }

      console.log(`Sent ${leads.length} follow-up reminders`);
    } catch (error) {
      console.error('Reminder job error:', error.message);
    }
  });

  console.log('Reminder job scheduled');
};

export default startReminderJob;
