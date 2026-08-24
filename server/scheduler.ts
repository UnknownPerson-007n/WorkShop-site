import schedule from "node-schedule";
import { storage } from "./storage";
import { sendBookingReminder } from "./mail";

let schedulerRunning = false;

export function startScheduler() {
  if (schedulerRunning) return;
  schedulerRunning = true;

  schedule.scheduleJob("0 * * * *", async () => {
    await sendBookingReminders();
  });

  console.log("Booking reminder scheduler started");
}

async function sendBookingReminders() {
  try {
    const now = new Date();
    const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const upcomingBookings = await storage.getConfirmedBookingsBetween(
      now,
      in24h,
    );

    for (const booking of upcomingBookings) {
      try {
        await sendBookingReminder(booking.email, booking.name, {
          carModel: booking.carModel,
          serviceType: booking.serviceType,
          bookingDate: booking.bookingDate,
        });
        await storage.markReminderSent(booking.id);
        console.log(`Reminder sent for booking ${booking.id}`);
      } catch (error) {
        console.error(
          `Failed to send reminder for booking ${booking.id}:`,
          error,
        );
      }
    }

    if (upcomingBookings.length > 0) {
      console.log(
        `Sent reminders for ${upcomingBookings.length} upcoming bookings`,
      );
    }
  } catch (error) {
    console.error("Error in sending booking reminders:", error);
  }
}

export async function triggerReminderCheck() {
  console.log("Manually triggering reminder check...");
  await sendBookingReminders();
}
