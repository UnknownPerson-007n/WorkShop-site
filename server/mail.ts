import nodemailer from "nodemailer";

const SMTP_USER = process.env.SMTP_USER ?? "";
const SMTP_PASS = process.env.SMTP_PASS ?? "";
const ADMIN_EMAIL =
  process.env.ADMIN_EMAIL || SMTP_USER || "newmotorland01@gmail.com";
const FROM = `"New Motor Land" <${SMTP_USER || ADMIN_EMAIL}>`;

let cachedTransporter: nodemailer.Transporter | null = null;
let credentialsWarned = false;

function getTransporter(): nodemailer.Transporter | null {
  if (!SMTP_USER || !SMTP_PASS) {
    if (!credentialsWarned) {
      credentialsWarned = true;
      console.warn(
        "[mail] SMTP_USER/SMTP_PASS not set - outgoing emails are disabled.",
      );
    }
    return null;
  }
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });
  }
  return cachedTransporter;
}

export async function sendBookingConfirmation(
  email: string,
  name: string,
  bookingData: {
    carModel: string;
    serviceType: string;
    bookingDate: Date;
  },
) {
  const dateStr = bookingData.bookingDate.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Booking Confirmation</h2>
      <p>Dear ${name},</p>
      <p>Thank you for booking with New Motor Land! Here are your booking details:</p>
      
      <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Car Model:</strong> ${bookingData.carModel}</p>
        <p><strong>Service Type:</strong> ${bookingData.serviceType}</p>
        <p><strong>Booking Date:</strong> ${dateStr}</p>
      </div>
      
      <p>We will confirm your booking shortly. If you have any questions, feel free to contact us at <strong>+91 96427 43070</strong>.</p>
      
      <p style="color: #666; font-size: 12px; margin-top: 30px;">
        Best regards,<br/>
        New Motor Land Team
      </p>
    </div>
  `;

  try {
    const tx = getTransporter();
    if (!tx) return;

    await tx.sendMail({
      from: FROM,
      to: email,
      subject: "Booking Confirmation - New Motor Land",
      html,
    });
    console.log(`Booking confirmation email sent to ${email}`);
  } catch (error) {
    console.error("Failed to send booking email:", error);
  }
}

export async function sendContactConfirmation(
  email: string,
  name: string,
  message: string,
) {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">We Received Your Message</h2>
      <p>Dear ${name},</p>
      <p>Thank you for reaching out to New Motor Land. We have received your message and will get back to you soon.</p>
      
      <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Your Message:</strong></p>
        <p style="color: #666;">${message}</p>
      </div>
      
      <p>Our team will review your inquiry and contact you within 24 hours.</p>
      
      <p style="color: #666; font-size: 12px; margin-top: 30px;">
        Best regards,<br/>
        New Motor Land Team
      </p>
    </div>
  `;

  try {
    const tx = getTransporter();
    if (!tx) return;

    await tx.sendMail({
      from: FROM,
      to: email,
      subject: "We Received Your Message - New Motor Land",
      html,
    });
    console.log(`Contact confirmation email sent to ${email}`);
  } catch (error) {
    console.error("Failed to send contact email:", error);
  }
}

export async function sendBookingNotificationToAdmin(bookingData: {
  name: string;
  email: string;
  phone: string;
  carModel: string;
  serviceType: string;
  bookingDate: Date;
  carIssue?: string;
}) {
  const dateStr = bookingData.bookingDate.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const timeStr = bookingData.bookingDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">New Booking Received</h2>
      <p>A new service booking has been received. Here are the details:</p>
      
      <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Customer Name:</strong> ${bookingData.name}</p>
        <p><strong>Email:</strong> ${bookingData.email}</p>
        <p><strong>Phone:</strong> ${bookingData.phone}</p>
        <p><strong>Car Model:</strong> ${bookingData.carModel}</p>
        <p><strong>Service Type:</strong> ${bookingData.serviceType}</p>
        <p><strong>Booking Date:</strong> ${dateStr}</p>
        <p><strong>Booking Time:</strong> ${timeStr}</p>
        ${bookingData.carIssue ? `<p><strong>Car Issue:</strong> ${bookingData.carIssue}</p>` : ""}
      </div>
      
      <p>Please confirm the booking with the customer as soon as possible.</p>
      
      <p style="color: #666; font-size: 12px; margin-top: 30px;">
        New Motor Land Dashboard
      </p>
    </div>
  `;

  try {
    const tx = getTransporter();
    if (!tx) return;

    await tx.sendMail({
      from: FROM,
      to: ADMIN_EMAIL,
      subject: `New Booking - ${bookingData.name} (${bookingData.serviceType})`,
      html,
    });
    console.log("Booking notification email sent to admin");
  } catch (error) {
    console.error("Failed to send booking notification to admin:", error);
  }
}

export async function sendContactNotificationToAdmin(contactData: {
  name: string;
  email: string;
  phone: string;
  message: string;
}) {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">New Contact Message</h2>
      <p>A new contact message has been received. Here are the details:</p>
      
      <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Name:</strong> ${contactData.name}</p>
        <p><strong>Email:</strong> ${contactData.email}</p>
        <p><strong>Phone:</strong> ${contactData.phone}</p>
        <p><strong>Message:</strong></p>
        <p style="color: #666;">${contactData.message}</p>
      </div>
      
      <p>Please respond to this inquiry as soon as possible.</p>
      
      <p style="color: #666; font-size: 12px; margin-top: 30px;">
        New Motor Land Dashboard
      </p>
    </div>
  `;

  try {
    const tx = getTransporter();
    if (!tx) return;

    await tx.sendMail({
      from: FROM,
      to: ADMIN_EMAIL,
      subject: `New Contact Message from ${contactData.name}`,
      html,
    });
    console.log("Contact notification email sent to admin");
  } catch (error) {
    console.error("Failed to send contact notification to admin:", error);
  }
}

export async function sendBookingReminder(
  email: string,
  name: string,
  bookingData: {
    carModel: string;
    serviceType: string;
    bookingDate: Date;
  },
) {
  const dateStr = bookingData.bookingDate.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const timeStr = bookingData.bookingDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #f97316;">Booking Reminder</h2>
      <p>Dear ${name},</p>
      <p>We wanted to remind you that you have an upcoming service booking with us!</p>
      
      <div style="background: #fff7ed; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f97316;">
        <p><strong>Service Reminder:</strong></p>
        <p><strong>Car Model:</strong> ${bookingData.carModel}</p>
        <p><strong>Service Type:</strong> ${bookingData.serviceType}</p>
        <p><strong>Scheduled Date:</strong> ${dateStr}</p>
        <p><strong>Scheduled Time:</strong> ${timeStr}</p>
      </div>
      
      <p>Please make sure to arrive on time. If you need to reschedule or have any questions, please contact us at <strong>+91 96427 43070</strong>.</p>
      
      <p>We look forward to serving you!</p>
      
      <p style="color: #666; font-size: 12px; margin-top: 30px;">
        Best regards,<br/>
        New Motor Land Team
      </p>
    </div>
  `;

  try {
    const tx = getTransporter();
    if (!tx) return;

    await tx.sendMail({
      from: FROM,
      to: email,
      subject: `Reminder: Your Booking on ${dateStr} - New Motor Land`,
      html,
    });
    console.log(`Booking reminder email sent to ${email}`);
  } catch (error) {
    console.error("Failed to send booking reminder email:", error);
  }
}

export async function sendBookingCancellationConfirmation(
  email: string,
  name: string,
  bookingData: {
    carModel: string;
    serviceType: string;
    bookingDate: Date;
    reason?: string;
  },
) {
  const dateStr = bookingData.bookingDate.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #ef4444;">Booking Cancellation Confirmed</h2>
      <p>Dear ${name},</p>
      <p>Your booking has been successfully cancelled. Here are the cancellation details:</p>
      
      <div style="background: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
        <p><strong>Cancelled Booking Details:</strong></p>
        <p><strong>Car Model:</strong> ${bookingData.carModel}</p>
        <p><strong>Service Type:</strong> ${bookingData.serviceType}</p>
        <p><strong>Original Booking Date:</strong> ${dateStr}</p>
        ${bookingData.reason ? `<p><strong>Reason for Cancellation:</strong> ${bookingData.reason}</p>` : ""}
      </div>
      
      <p>If you would like to reschedule your booking, please visit our website or contact us at <strong>+91 96427 43070</strong>. We'd be happy to help!</p>
      
      <p>We hope to serve you in the future.</p>
      
      <p style="color: #666; font-size: 12px; margin-top: 30px;">
        Best regards,<br/>
        New Motor Land Team
      </p>
    </div>
  `;

  try {
    const tx = getTransporter();
    if (!tx) return;

    await tx.sendMail({
      from: FROM,
      to: email,
      subject: "Booking Cancellation Confirmed - New Motor Land",
      html,
    });
    console.log(`Booking cancellation confirmation email sent to ${email}`);
  } catch (error) {
    console.error("Failed to send booking cancellation email:", error);
  }
}

export async function sendBookingCancellationNotificationToAdmin(cancellationData: {
  name: string;
  email: string;
  phone: string;
  carModel: string;
  serviceType: string;
  bookingDate: Date;
  reason?: string;
}) {
  const dateStr = cancellationData.bookingDate.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #ef4444;">Booking Cancelled</h2>
      <p>A booking has been cancelled. Here are the details:</p>
      
      <div style="background: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
        <p><strong>Customer Name:</strong> ${cancellationData.name}</p>
        <p><strong>Email:</strong> ${cancellationData.email}</p>
        <p><strong>Phone:</strong> ${cancellationData.phone}</p>
        <p><strong>Car Model:</strong> ${cancellationData.carModel}</p>
        <p><strong>Service Type:</strong> ${cancellationData.serviceType}</p>
        <p><strong>Original Booking Date:</strong> ${dateStr}</p>
        ${cancellationData.reason ? `<p><strong>Reason for Cancellation:</strong> ${cancellationData.reason}</p>` : ""}
      </div>
      
      <p>This booking slot is now available for other customers.</p>
      
      <p style="color: #666; font-size: 12px; margin-top: 30px;">
        New Motor Land Dashboard
      </p>
    </div>
  `;

  try {
    const tx = getTransporter();
    if (!tx) return;

    await tx.sendMail({
      from: FROM,
      to: ADMIN_EMAIL,
      subject: `Booking Cancelled - ${cancellationData.name} (${cancellationData.serviceType})`,
      html,
    });
    console.log("Booking cancellation notification email sent to admin");
  } catch (error) {
    console.error(
      "Failed to send booking cancellation notification to admin:",
      error,
    );
  }
}
