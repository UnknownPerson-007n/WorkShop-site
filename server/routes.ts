import type { Express } from "express";
import type { Server } from "http";
import { z } from "zod";
import { api } from "@shared/routes";
import {
  WORKSHOP,
  timeSlots,
  type Booking,
} from "@shared/schema";
import { storage } from "./storage";
import {
  adminAuthMiddleware,
  createAdminSessionToken,
  isValidAdminToken,
  verifyAdminPassword,
} from "./admin-auth";
import { createRateLimiter } from "./rate-limit";
import {
  sendBookingConfirmation,
  sendContactConfirmation,
  sendBookingNotificationToAdmin,
  sendContactNotificationToAdmin,
  sendBookingCancellationConfirmation,
  sendBookingCancellationNotificationToAdmin,
} from "./mail";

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

function ymd(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: "Too many login attempts. Please try again in a few minutes.",
});

const publicWriteLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 20,
});

const lookupLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 30,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  app.post(api.admin.login.path, loginLimiter, async (req, res) => {
    const password = (req.body as any)?.password;
    if (typeof password !== "string" || !verifyAdminPassword(password)) {
      return res.status(401).json({ message: "Incorrect admin password" });
    }
    return res.json({ token: createAdminSessionToken() });
  });

  app.get(api.admin.stats.path, adminAuthMiddleware, async (_req, res) => {
    const allBookings = await storage.getBookings();
    const allContacts = await storage.getContacts();

    const totals: Record<string, number> = {
      pending: 0,
      confirmed: 0,
      in_progress: 0,
      completed: 0,
      cancelled: 0,
    };
    for (const b of allBookings) {
      totals[b.status] = (totals[b.status] ?? 0) + 1;
    }

    const now = new Date();
    const todayStr = ymd(now);
    const in7 = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const todayBookings = allBookings.filter(
      (b) =>
        b.status !== "cancelled" && ymd(new Date(b.bookingDate)) === todayStr,
    ).length;

    const upcoming7Days = allBookings.filter(
      (b) =>
        b.status !== "cancelled" &&
        new Date(b.bookingDate) >= now &&
        new Date(b.bookingDate) <= in7,
    ).length;

    const pendingContacts = allContacts.filter((c) => !c.handled).length;

    const serviceCounts = new Map<string, number>();
    for (const b of allBookings) {
      if (b.status === "cancelled") continue;
      serviceCounts.set(
        b.serviceType,
        (serviceCounts.get(b.serviceType) ?? 0) + 1,
      );
    }
    const popularServices = Array.from(serviceCounts.entries())
      .map(([serviceType, count]) => ({ serviceType, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const dailyLast14Days: { date: string; count: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = ymd(d);
      dailyLast14Days.push({
        date: key,
        count: allBookings.filter((b) => ymd(new Date(b.createdAt)) === key)
          .length,
      });
    }

    return res.json({
      totals,
      todayBookings,
      upcoming7Days,
      pendingContacts,
      popularServices,
      dailyLast14Days,
      recentBookings: allBookings.slice(0, 5),
    });
  });

  app.post(api.contact.create.path, publicWriteLimiter, async (req, res) => {
    try {
      const input = api.contact.create.input.parse(req.body);
      await storage.createContact(input);
      await sendContactConfirmation(input.email, input.name, input.message);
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

  app.patch(
    api.contact.setHandled.path,
    adminAuthMiddleware,
    async (req, res) => {
      try {
        const input = api.contact.setHandled.input.parse(req.body);
        const updated = await storage.setContactHandled(
          String(req.params.id),
          input.handled,
        );
        if (!updated) {
          return res.status(404).json({ message: "Contact not found" });
        }
        return res.json({ ok: true });
      } catch (err) {
        if (err instanceof z.ZodError) {
          return res.status(400).json(zodToValidationError(err));
        }
        throw err;
      }
    },
  );

  app.delete(api.contact.delete.path, adminAuthMiddleware, async (req, res) => {
    const deleted = await storage.deleteContact(String(req.params.id));
    if (!deleted) {
      return res.status(404).json({ message: "Contact not found" });
    }
    return res.json({ ok: true });
  });

  app.get(
    api.bookings.availability.path,
    async (req, res) => {
      const dateStr = String(req.query.date ?? "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return res.status(400).json({
          message: "Query param 'date' must be in YYYY-MM-DD format",
        });
      }

      const dayStart = new Date(`${dateStr}T00:00:00`);

      const slots = [];
      for (let hour = WORKSHOP.openHour; hour <= WORKSHOP.lastSlotHour; hour++) {
        const booked = await storage.countActiveBookingsForSlot(
          dayStart,
          hour,
        );
        slots.push({
          time: `${String(hour).padStart(2, "0")}:00`,
          booked,
        });
      }

      return res.json({ date: dateStr, slots });
    },
  );

  app.post(api.bookings.create.path, publicWriteLimiter, async (req, res) => {
    try {
      const input = api.bookings.create.input.parse(req.body);
      const when = new Date(input.bookingDate);

      if (!isTodayOrFuture(when)) {
        return res.status(400).json({
          message: "Booking date must be today or a future date",
          field: "bookingDate",
        });
      }

      if (when.getDay() === WORKSHOP.closedWeekday) {
        return res.status(400).json({
          message:
            "The workshop is closed on Sundays. Please pick another day (Mon–Sat).",
          field: "bookingDate",
        });
      }

      const hour = when.getHours();
      if (hour < WORKSHOP.openHour || hour > WORKSHOP.lastSlotHour) {
        return res.status(400).json({
          message: `Time slots run ${String(WORKSHOP.openHour).padStart(2, "0")}:00–${String(WORKSHOP.lastSlotHour).padStart(2, "0")}:00 (Mon–Sat)`,
          field: "bookingDate",
        });
      }

      if (
        isTodayOrFuture(when) &&
        ymd(when) === ymd(new Date()) &&
        when.getTime() <= Date.now()
      ) {
        return res.status(400).json({
          message: "Please choose a time slot later today or a future date",
          field: "bookingDate",
        });
      }

      const booked = await storage.countActiveBookingsForSlot(
        when,
        hour,
      );
      if (booked >= WORKSHOP.slotCapacity) {
        return res.status(400).json({
          message:
            "That time slot is fully booked. Please choose a different time.",
          field: "bookingDate",
        });
      }

      const created = await storage.createBooking({
        ...input,
        notes: input.notes ?? null,
      });
      await sendBookingConfirmation(input.email, input.name, {
        carModel: input.carModel,
        serviceType: input.serviceType,
        bookingDate: when,
      });
      await sendBookingNotificationToAdmin({
        name: input.name,
        email: input.email,
        phone: input.phone,
        carModel: input.carModel,
        serviceType: input.serviceType,
        bookingDate: when,
        carIssue: input.notes ?? undefined,
      });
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
    return res.json(sanitizeBooking(booking));
  });

  app.post(api.bookings.lookup.path, lookupLimiter, async (req, res) => {
    try {
      const input = api.bookings.lookup.input.parse(req.body);
      const booking = await storage.lookupBooking(
        input.id.trim(),
        input.phone,
      );
      if (!booking) {
        return res.status(404).json({
          message:
            "No booking found for that ID and phone number combination.",
        });
      }
      return res.json(sanitizeBooking(booking));
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json(zodToValidationError(err));
      }
      throw err;
    }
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

  app.post(api.bookings.cancel.path, lookupLimiter, async (req, res) => {
    try {
      const input = api.bookings.cancel.input.parse(req.body);
      const isAdmin = isValidAdminToken(
        req.headers["x-admin-token"] as string | undefined,
      );

      const booking = await storage.getBooking(String(req.params.id));
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      if (!isAdmin) {
        if (!input.phone || input.phone !== booking.phone) {
          return res.status(403).json({
            message:
              "Phone number does not match this booking. Cancellation denied.",
          });
        }
      }

      if (booking.status === "cancelled") {
        return res
          .status(400)
          .json({ message: "Booking is already cancelled" });
      }

      const updated = await storage.updateBookingStatus(
        String(req.params.id),
        "cancelled",
      );

      if (!updated) {
        return res.status(404).json({ message: "Booking not found" });
      }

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

function sanitizeBooking(booking: Booking) {
  return { ...booking, reminderSent: undefined };
}
