import { sql } from "drizzle-orm";
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { nanoid } from "nanoid";

export const contacts = sqliteTable("contacts", {
  id: text("id")
    .primaryKey()
    .$default(() => nanoid()),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  message: text("message").notNull(),
  handled: integer("handled", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$default(() => new Date()),
});

export const bookings = sqliteTable("bookings", {
  id: text("id")
    .primaryKey()
    .$default(() => nanoid()),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  carModel: text("car_model").notNull(),
  serviceType: text("service_type").notNull(),
  bookingDate: integer("booking_date", { mode: "timestamp" }).notNull(),
  notes: text("notes"),
  status: text("status").notNull().default("pending"),
  reminderSent: integer("reminder_sent", { mode: "boolean" })
    .notNull()
    .default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$default(() => new Date()),
});

export const WORKSHOP = {
  openHour: 9,
  lastSlotHour: 20,
  slotCapacity: 2,
  closedWeekday: 0,
} as const;

export const timeSlots = Array.from(
  { length: WORKSHOP.lastSlotHour - WORKSHOP.openHour + 1 },
  (_, i) => `${String(WORKSHOP.openHour + i).padStart(2, "0")}:00`,
);

export const insertContactSchema = createInsertSchema(contacts).omit({
  id: true,
  handled: true,
  createdAt: true,
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  status: true,
  createdAt: true,
});

export const updateBookingSchema = z.object({
  status: z.enum([
    "pending",
    "confirmed",
    "in_progress",
    "completed",
    "cancelled",
  ]),
});

export type Contact = typeof contacts.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;

export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;

export type CreateContactRequest = InsertContact;
export type ContactResponse = Contact;
export type ContactsListResponse = Contact[];

export type CreateBookingRequest = InsertBooking;
export type UpdateBookingRequest = z.infer<typeof updateBookingSchema>;
export type BookingResponse = Booking;
export type BookingsListResponse = Booking[];

export const serviceTypeEnum = z.enum([
  "Mechanical Service",
  "AC Service",
  "Denting",
  "Painting",
  "Brake Inspection",
  "Oil Change",
  "Battery Check",
  "Wheel Alignment",
  "Car Modification",
]);

export type ServiceType = z.infer<typeof serviceTypeEnum>;

export const bookingLookupSchema = z.object({
  id: z.string().min(4, "Booking ID is required"),
  phone: z.string().regex(/^\d{10}$/, "Phone number must be exactly 10 digits"),
});

export const cancelBookingSchema = z.object({
  reason: z.string().max(1000).optional(),
  phone: z
    .string()
    .regex(/^\d{10}$/, "Phone number must be exactly 10 digits")
    .optional(),
});

export type BookingLookupRequest = z.infer<typeof bookingLookupSchema>;
export type CancelBookingRequest = z.infer<typeof cancelBookingSchema>;
