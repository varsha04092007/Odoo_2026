const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, html, text }) => {
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASSWORD;

  if (!emailUser || !emailPass) {
    console.log('----------------------------------------------------');
    console.log(`[Dev Email Utility Log]`);
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body:\n${text || html}`);
    console.log('----------------------------------------------------');
    return { devMode: true, message: 'Logged email to console in dev mode.' };
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail', // or custom SMTP host
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });

  return await transporter.sendMail({
    from: `"Employee Management" <${emailUser}>`,
    to,
    subject,
    text,
    html,
  });
};

module.exports = sendEmail;
