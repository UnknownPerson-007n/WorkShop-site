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
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$default(() => new Date()),
});

export const insertContactSchema = createInsertSchema(contacts).omit({
  id: true,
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
]);

export type ServiceType = z.infer<typeof serviceTypeEnum>;
