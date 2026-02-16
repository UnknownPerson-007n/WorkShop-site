import schedule from "node-schedule";
import { db } from "./db";
import { bookings } from "@shared/schema";
import { lt, gt, and, eq } from "drizzle-orm";
import { sendBookingReminder } from "./mail";

let schedulerRunning = false;

export function startScheduler() {
  if (schedulerRunning) return;
  schedulerRunning = true;

  // Run reminder check every hour
  schedule.scheduleJob("0 * * * *", async () => {
    await sendBookingReminders();
  });

  console.log("Booking reminder scheduler started");
}

async function sendBookingReminders() {
  try {
    const now = new Date();
    // Get bookings that are within the next 24 hours and haven't been reminded
    const upcomingBookings = await db
      .select()
      .from(bookings)
      .where(
        and(
          gt(bookings.bookingDate, now),
          lt(
            bookings.bookingDate,
            new Date(now.getTime() + 24 * 60 * 60 * 1000),
          ),
          // Only for confirmed or pending bookings (not cancelled/completed)
          eq(bookings.status, "confirmed"),
        ),
      );

    for (const booking of upcomingBookings) {
      try {
        await sendBookingReminder(booking.email, booking.name, {
          carModel: booking.carModel,
          serviceType: booking.serviceType,
          bookingDate: booking.bookingDate,
        });

        // Log the reminder as sent (in a real app, update a reminderSent column)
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

// Optional: Manual trigger for testing
export async function triggerReminderCheck() {
  console.log("Manually triggering reminder check...");
  await sendBookingReminders();
}
