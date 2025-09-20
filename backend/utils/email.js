import nodemailer from "nodemailer";
export const sendEmail = async ({ to, subject, text }) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,    
      port: process.env.SMTP_PORT,      
      secure: process.env.SMTP_PORT == 465,
      auth: {
        user: process.env.SMTP_USER,    
        pass: process.env.SMTP_PASS,  
      },
    });

    const mailOptions = {
      from: `"BlogBreeze" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
    };

    await transporter.sendMail(mailOptions);
    console.log("✅ Email sent to:", to);
  } catch (err) {
    console.error("❌ Email sending failed:", err);
    throw new Error("Email sending failed");
  }
};
