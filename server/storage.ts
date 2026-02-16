import { db } from "./db";
import { bookings, contacts, type Booking, type InsertBooking, type Contact, type InsertContact } from "@shared/schema";
import { desc, eq } from "drizzle-orm";

export interface IStorage {
  createContact(input: InsertContact): Promise<Contact>;
  getContacts(): Promise<Contact[]>;

  createBooking(input: InsertBooking): Promise<Booking>;
  getBookings(): Promise<Booking[]>;
  getBooking(id: string): Promise<Booking | undefined>;
  updateBookingStatus(id: string, status: Booking["status"]): Promise<Booking | undefined>;
}

export class DatabaseStorage implements IStorage {
  async createContact(input: InsertContact): Promise<Contact> {
    const [created] = await db.insert(contacts).values(input).returning();
    return created;
  }

  async getContacts(): Promise<Contact[]> {
    return await db.select().from(contacts).orderBy(desc(contacts.createdAt));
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
}

export const storage = new DatabaseStorage();
