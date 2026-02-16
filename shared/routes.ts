import { z } from "zod";
import {
  insertBookingSchema,
  insertContactSchema,
  updateBookingSchema,
  serviceTypeEnum,
} from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

const phone10 = z
  .string()
  .regex(/^\d{10}$/, "Phone number must be exactly 10 digits");

const contactInput = insertContactSchema.extend({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Please enter a valid email"),
  phone: phone10,
  message: z.string().min(5, "Message is required"),
});

const bookingInput = insertBookingSchema.extend({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Please enter a valid email"),
  phone: phone10,
  carModel: z.string().min(2, "Car model is required"),
  serviceType: serviceTypeEnum,
  bookingDate: z.coerce.date(),
  notes: z.string().max(2000).optional().nullable(),
});

export const api = {
  contact: {
    create: {
      method: "POST" as const,
      path: "/api/contact" as const,
      input: contactInput,
      responses: {
        201: z.object({ ok: z.literal(true) }),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: "GET" as const,
      path: "/api/contact" as const,
      responses: {
        200: z.array(
          z.object({
            id: z.string(),
            name: z.string(),
            email: z.string(),
            phone: z.string(),
            message: z.string(),
            createdAt: z.union([z.string(), z.date()]),
          }),
        ),
      },
    },
  },
  bookings: {
    create: {
      method: "POST" as const,
      path: "/api/bookings" as const,
      input: bookingInput,
      responses: {
        201: z.object({ id: z.string() }),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: "GET" as const,
      path: "/api/bookings" as const,
      responses: {
        200: z.array(
          z.object({
            id: z.string(),
            name: z.string(),
            email: z.string(),
            phone: z.string(),
            carModel: z.string(),
            serviceType: z.string(),
            bookingDate: z.union([z.string(), z.date()]),
            notes: z.string().nullable().optional(),
            status: z.string(),
            createdAt: z.union([z.string(), z.date()]),
          }),
        ),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/bookings/:id" as const,
      responses: {
        200: z.object({
          id: z.string(),
          name: z.string(),
          email: z.string(),
          phone: z.string(),
          carModel: z.string(),
          serviceType: z.string(),
          bookingDate: z.union([z.string(), z.date()]),
          notes: z.string().nullable().optional(),
          status: z.string(),
          createdAt: z.union([z.string(), z.date()]),
        }),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: "PUT" as const,
      path: "/api/bookings/:id" as const,
      input: updateBookingSchema,
      responses: {
        200: z.object({ ok: z.literal(true) }),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    cancel: {
      method: "POST" as const,
      path: "/api/bookings/:id/cancel" as const,
      input: z.object({
        reason: z.string().optional(),
      }),
      responses: {
        200: z.object({ ok: z.literal(true) }),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(
  path: string,
  params?: Record<string, string | number>,
): string {
  let url = path;
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url = url.replace(`:${key}`, String(value));
    }
  }
  return url;
}

export type ContactCreateInput = z.infer<typeof api.contact.create.input>;
export type BookingCreateInput = z.infer<typeof api.bookings.create.input>;
export type BookingUpdateInput = z.infer<typeof api.bookings.update.input>;

export type ValidationError = z.infer<typeof errorSchemas.validation>;
export type NotFoundError = z.infer<typeof errorSchemas.notFound>;
export type InternalError = z.infer<typeof errorSchemas.internal>;
