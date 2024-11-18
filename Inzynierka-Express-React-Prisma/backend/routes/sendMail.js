const nodemailer = require('nodemailer');

async function sendMail(foundCredentials, resetLink, subject, text) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error('Email credentials are not set. Skipping email sending.');
    return;
  }
  if (!foundCredentials || !foundCredentials.email) {
    console.error('No recipient email defined');
    return;
  }
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: foundCredentials.email,
    subject: subject || 'Default Subject',
    text: text || `Click on the link to reset your password: ${resetLink}`,
  };
  try {
    console.log(`Sending email to: ${foundCredentials.email}`);
    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result);
    return result;
  } catch (error) {
    console.error('Failed to send email:', error);
    throw error;
  }
}
module.exports = sendMail;
