import { db } from "./db";
import { bookings, contacts, type Booking, type InsertBooking, type Contact, type InsertContact } from "@shared/schema";
import { desc, eq, and, gte, lt, ne, sql } from "drizzle-orm";

export interface IStorage {
  createContact(input: InsertContact): Promise<Contact>;
  getContacts(): Promise<Contact[]>;
  getContact(id: string): Promise<Contact | undefined>;
  setContactHandled(id: string, handled: boolean): Promise<Contact | undefined>;
  deleteContact(id: string): Promise<boolean>;

  createBooking(input: InsertBooking): Promise<Booking>;
  getBookings(): Promise<Booking[]>;
  getBooking(id: string): Promise<Booking | undefined>;
  updateBookingStatus(id: string, status: Booking["status"]): Promise<Booking | undefined>;
  lookupBooking(id: string, phone: string): Promise<Booking | undefined>;
  countActiveBookingsForSlot(dayStart: Date, hour: number): Promise<number>;
  markReminderSent(id: string): Promise<void>;
  getConfirmedBookingsBetween(start: Date, end: Date): Promise<Booking[]>;
}

export class DatabaseStorage implements IStorage {
  async createContact(input: InsertContact): Promise<Contact> {
    const [created] = await db.insert(contacts).values(input).returning();
    return created;
  }

  async getContacts(): Promise<Contact[]> {
    return await db.select().from(contacts).orderBy(desc(contacts.createdAt));
  }

  async getContact(id: string): Promise<Contact | undefined> {
    const [found] = await db.select().from(contacts).where(eq(contacts.id, id));
    return found;
  }

  async setContactHandled(id: string, handled: boolean): Promise<Contact | undefined> {
    const [updated] = await db
      .update(contacts)
      .set({ handled })
      .where(eq(contacts.id, id))
      .returning();
    return updated;
  }

  async deleteContact(id: string): Promise<boolean> {
    const deleted = await db
      .delete(contacts)
      .where(eq(contacts.id, id))
      .returning({ id: contacts.id });
    return deleted.length > 0;
  }

  async createBooking(input: InsertBooking): Promise<Booking> {
    const [created] = await db.insert(bookings).values(input).returning();
    return created;
  }

  async getBookings(): Promise<Booking[]> {
    return await db.select().from(bookings).orderBy(desc(bookings.createdAt));
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const [found] = await db.select().from(bookings).where(eq(bookings.id, id));
    return found;
  }

  async updateBookingStatus(id: string, status: Booking["status"]): Promise<Booking | undefined> {
    const [updated] = await db
      .update(bookings)
      .set({ status })
      .where(eq(bookings.id, id))
      .returning();
    return updated;
  }

  async lookupBooking(id: string, phone: string): Promise<Booking | undefined> {
    const [found] = await db
      .select()
      .from(bookings)
      .where(and(eq(bookings.id, id), eq(bookings.phone, phone)));
    return found;
  }

  async countActiveBookingsForSlot(
    dayStart: Date,
    hour: number,
  ): Promise<number> {
    const slotStart = new Date(dayStart);
    slotStart.setHours(hour, 0, 0, 0);
    const rows = await db
      .select({ count: sql<number>`count(*)` })
      .from(bookings)
      .where(
        and(
          gte(bookings.bookingDate, slotStart),
          lt(bookings.bookingDate, new Date(slotStart.getTime() + 60 * 60 * 1000)),
          ne(bookings.status, "cancelled"),
        ),
      );
    return Number(rows[0]?.count ?? 0);
  }

  async markReminderSent(id: string): Promise<void> {
    await db.update(bookings).set({ reminderSent: true }).where(eq(bookings.id, id));
  }

  async getConfirmedBookingsBetween(start: Date, end: Date): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(
        and(
          eq(bookings.status, "confirmed"),
          eq(bookings.reminderSent, false),
          gte(bookings.bookingDate, start),
          lt(bookings.bookingDate, end),
        ),
      );
  }
}

export const storage = new DatabaseStorage();
