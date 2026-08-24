import { z } from "zod";
import {
  insertBookingSchema,
  insertContactSchema,
  updateBookingSchema,
  serviceTypeEnum,
  bookingLookupSchema,
  cancelBookingSchema,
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

const bookingResponse = z.object({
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
});

const contactResponse = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  phone: z.string(),
  message: z.string(),
  handled: z.boolean().optional(),
  createdAt: z.union([z.string(), z.date()]),
});

export const api = {
  admin: {
    login: {
      method: "POST" as const,
      path: "/api/admin/login" as const,
      input: z.object({ password: z.string().min(1) }),
      responses: {
        200: z.object({ token: z.string() }),
        401: errorSchemas.validation,
        429: errorSchemas.validation,
      },
    },
    stats: {
      method: "GET" as const,
      path: "/api/admin/stats" as const,
      responses: {
        200: z.object({
          totals: z.record(z.string(), z.number()),
          todayBookings: z.number(),
          upcoming7Days: z.number(),
          pendingContacts: z.number(),
          popularServices: z.array(
            z.object({ serviceType: z.string(), count: z.number() }),
          ),
          dailyLast14Days: z.array(
            z.object({ date: z.string(), count: z.number() }),
          ),
          recentBookings: z.array(bookingResponse),
        }),
      },
    },
  },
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
        200: z.array(contactResponse),
      },
    },
    setHandled: {
      method: "PATCH" as const,
      path: "/api/contact/:id/handled" as const,
      input: z.object({ handled: z.boolean() }),
      responses: {
        200: z.object({ ok: z.literal(true) }),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: "DELETE" as const,
      path: "/api/contact/:id" as const,
      responses: {
        200: z.object({ ok: z.literal(true) }),
        404: errorSchemas.notFound,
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
        200: z.array(bookingResponse),
      },
    },
    availability: {
      method: "GET" as const,
      path: "/api/bookings/availability" as const,
      responses: {
        200: z.object({
          date: z.string(),
          slots: z.array(
            z.object({ time: z.string(), booked: z.number() }),
          ),
        }),
      },
    },
    lookup: {
      method: "POST" as const,
      path: "/api/bookings/lookup" as const,
      input: bookingLookupSchema,
      responses: {
        200: bookingResponse,
        403: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/bookings/:id" as const,
      responses: {
        200: bookingResponse,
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
      input: cancelBookingSchema,
      responses: {
        200: z.object({ ok: z.literal(true) }),
        400: errorSchemas.validation,
        403: errorSchemas.validation,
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
export type BookingLookupInput = z.infer<typeof api.bookings.lookup.input>;
export type BookingCancelInput = z.infer<typeof api.bookings.cancel.input>;
export type AdminStatsResponse = z.infer<
  (typeof api.admin.stats.responses)[200]
>;

export type ValidationError = z.infer<typeof errorSchemas.validation>;
export type NotFoundError = z.infer<typeof errorSchemas.notFound>;
export type InternalError = z.infer<typeof errorSchemas.internal>;
