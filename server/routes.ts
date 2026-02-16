import type { Express } from "express";
import type { Server } from "http";
import { z } from "zod";
import { api } from "@shared/routes";
import { storage } from "./storage";
import { adminAuthMiddleware } from "./admin-auth";
import {
  sendBookingConfirmation,
  sendContactConfirmation,
  sendBookingNotificationToAdmin,
  sendContactNotificationToAdmin,
  sendBookingCancellationConfirmation,
  sendBookingCancellationNotificationToAdmin,
} from "./mail";
// Twilio WhatsApp integration removed

function zodToValidationError(err: z.ZodError) {
  const first = err.errors[0];
  return {
    message: first?.message ?? "Validation error",
    field: first?.path?.length ? first.path.join(".") : undefined,
  };
}

function isTodayOrFuture(d: Date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const cmp = new Date(d);
  cmp.setHours(0, 0, 0, 0);
  return cmp.getTime() >= today.getTime();
}

async function seedDatabase() {
  const existingBookings = await storage.getBookings();
  if (existingBookings.length > 0) return;

  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  tomorrow.setHours(11, 0, 0, 0);

  const nextWeek = new Date(now);
  nextWeek.setDate(now.getDate() + 7);
  nextWeek.setHours(15, 30, 0, 0);

  await storage.createContact({
    name: "Ahmed Ali Shaik",
    email: "newmotorland01@gmail.com",
    phone: "9642743070",
    message:
      "Hi, I'd like to know more about regular service packages and pricing for a hatchback.",
  });

  await storage.createContact({
    name: "Sana",
    email: "sana@example.com",
    phone: "9876543210",
    message:
      "Do you offer AC diagnostics and gas refill? Looking to book this weekend.",
  });

  await storage.createBooking({
    name: "Rahul",
    email: "rahul@example.com",
    phone: "9123456789",
    carModel: "Hyundai i20",
    serviceType: "Mechanical Service",
    bookingDate: tomorrow,
    notes: "Hearing noise while braking. Please check brake pads and discs.",
  });

  await storage.createBooking({
    name: "Meera",
    email: "meera@example.com",
    phone: "9988776655",
    carModel: "Honda City",
    serviceType: "AC Service",
    bookingDate: nextWeek,
    notes: "AC cooling reduced; also requesting cabin filter replacement.",
  });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  await seedDatabase();

  app.post(api.contact.create.path, async (req, res) => {
    try {
      const input = api.contact.create.input.parse(req.body);
      await storage.createContact(input);
      // Send confirmation email to customer
      await sendContactConfirmation(input.email, input.name, input.message);
      // Send notification email to admin
      await sendContactNotificationToAdmin({
        name: input.name,
        email: input.email,
        phone: input.phone,
        message: input.message,
      });
      return res.status(201).json({ ok: true });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json(zodToValidationError(err));
      }
      throw err;
    }
  });

  app.get(api.contact.list.path, adminAuthMiddleware, async (_req, res) => {
    const all = await storage.getContacts();
    return res.json(all);
  });

  app.post(api.bookings.create.path, async (req, res) => {
    try {
      const input = api.bookings.create.input.parse(req.body);
      if (!isTodayOrFuture(new Date(input.bookingDate))) {
        return res.status(400).json({
          message: "Booking date must be today or a future date",
          field: "bookingDate",
        });
      }

      const created = await storage.createBooking({
        ...input,
        notes: input.notes ?? null,
      });
      // Send confirmation email to customer
      await sendBookingConfirmation(input.email, input.name, {
        carModel: input.carModel,
        serviceType: input.serviceType,
        bookingDate: new Date(input.bookingDate),
      });
      // Send notification email to admin
      await sendBookingNotificationToAdmin({
        name: input.name,
        email: input.email,
        phone: input.phone,
        carModel: input.carModel,
        serviceType: input.serviceType,
        bookingDate: new Date(input.bookingDate),
        carIssue: input.carIssue,
      });
      // WhatsApp integration removed
      return res.status(201).json({ id: created.id });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json(zodToValidationError(err));
      }
      throw err;
    }
  });

  app.get(api.bookings.list.path, adminAuthMiddleware, async (_req, res) => {
    const all = await storage.getBookings();
    return res.json(all);
  });

  app.get(api.bookings.get.path, adminAuthMiddleware, async (req, res) => {
    const booking = await storage.getBooking(String(req.params.id));
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    return res.json(booking);
  });

  app.put(api.bookings.update.path, adminAuthMiddleware, async (req, res) => {
    try {
      const input = api.bookings.update.input.parse(req.body);
      const updated = await storage.updateBookingStatus(
        String(req.params.id),
        input.status,
      );
      if (!updated) {
        return res.status(404).json({ message: "Booking not found" });
      }
      return res.json({ ok: true });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json(zodToValidationError(err));
      }
      throw err;
    }
  });

  app.post(api.bookings.cancel.path, async (req, res) => {
    try {
      const input = api.bookings.cancel.input.parse(req.body);

      // Get the booking details before cancelling
      const booking = await storage.getBooking(String(req.params.id));
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      // Check if booking is already cancelled
      if (booking.status === "cancelled") {
        return res
          .status(400)
          .json({ message: "Booking is already cancelled" });
      }

      // Update status to cancelled
      const updated = await storage.updateBookingStatus(
        String(req.params.id),
        "cancelled",
      );

      if (!updated) {
        return res.status(404).json({ message: "Booking not found" });
      }

      // Send cancellation emails
      await sendBookingCancellationConfirmation(booking.email, booking.name, {
        carModel: booking.carModel,
        serviceType: booking.serviceType,
        bookingDate: booking.bookingDate,
        reason: input.reason,
      });

      await sendBookingCancellationNotificationToAdmin({
        name: booking.name,
        email: booking.email,
        phone: booking.phone,
        carModel: booking.carModel,
        serviceType: booking.serviceType,
        bookingDate: booking.bookingDate,
        reason: input.reason,
      });

      return res.json({ ok: true });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json(zodToValidationError(err));
      }
      throw err;
    }
  });

  return httpServer;
}
