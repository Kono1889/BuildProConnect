import nodemailer from 'nodemailer';

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export const sendEmail = async ({ to, subject, html }) => {
  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: `"BuildProConnect" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('Email sending failed:', error.message);
    throw error;
  }
};

export const sendVerificationEmail = async (email, token) => {
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email?token=${token}`;
  const html = `
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
      <h1 style="color: #1e40af; margin-bottom: 24px;">Welcome to BuildProConnect!</h1>
      <p style="color: #475569; font-size: 16px; line-height: 1.6;">
        Thank you for registering. Please verify your email address by clicking the button below.
      </p>
      <a href="${verifyUrl}" style="display: inline-block; background: #2563eb; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 24px 0;">
        Verify Email
      </a>
      <p style="color: #94a3b8; font-size: 14px;">
        If the button doesn't work, copy and paste this link: ${verifyUrl}
      </p>
      <p style="color: #94a3b8; font-size: 14px;">This link expires in 24 hours.</p>
    </div>
  `;
  return sendEmail({ to: email, subject: 'Verify Your Email - BuildProConnect', html });
};

export const sendPasswordResetEmail = async (email, token) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
  const html = `
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
      <h1 style="color: #1e40af; margin-bottom: 24px;">Reset Your Password</h1>
      <p style="color: #475569; font-size: 16px; line-height: 1.6;">
        You requested a password reset. Click the button below to set a new password.
      </p>
      <a href="${resetUrl}" style="display: inline-block; background: #2563eb; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 24px 0;">
        Reset Password
      </a>
      <p style="color: #94a3b8; font-size: 14px;">
        If you didn't request this, please ignore this email. This link expires in 1 hour.
      </p>
    </div>
  `;
  return sendEmail({ to: email, subject: 'Password Reset - BuildProConnect', html });
};

export const sendInquiryNotificationEmail = async (agentEmail, clientName, propertyTitle) => {
  const html = `
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
      <h1 style="color: #1e40af; margin-bottom: 24px;">New Inquiry Received</h1>
      <p style="color: #475569; font-size: 16px; line-height: 1.6;">
        <strong>${clientName}</strong> has sent an inquiry about your property: <strong>${propertyTitle}</strong>.
      </p>
      <p style="color: #475569; font-size: 16px;">Log in to your dashboard to respond.</p>
      <a href="${process.env.CLIENT_URL}/dashboard/inquiries" style="display: inline-block; background: #2563eb; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 24px 0;">
        View Inquiry
      </a>
    </div>
  `;
  return sendEmail({ to: agentEmail, subject: `New Inquiry - ${propertyTitle}`, html });
};

export const sendFollowUpReminderEmail = async (agentEmail, leadName, leadId) => {
  const html = `
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
      <h1 style="color: #1e40af; margin-bottom: 24px;">Follow-Up Reminder</h1>
      <p style="color: #475569; font-size: 16px; line-height: 1.6;">
        You have a scheduled follow-up with <strong>${leadName}</strong> today.
      </p>
      <a href="${process.env.CLIENT_URL}/dashboard/leads/${leadId}" style="display: inline-block; background: #2563eb; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 24px 0;">
        View Lead
      </a>
    </div>
  `;
  return sendEmail({ to: agentEmail, subject: `Follow-Up Reminder: ${leadName}`, html });
};
