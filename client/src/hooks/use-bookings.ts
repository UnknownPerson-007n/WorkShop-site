import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  api,
  buildUrl,
  type BookingCreateInput,
  type BookingUpdateInput,
  type BookingLookupInput,
  type BookingCancelInput,
  type AdminStatsResponse,
} from "@shared/routes";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";

function parseWithLogging<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
  label: string,
): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function getAdminToken(): string | null {
  return localStorage.getItem("adminToken");
}

function adminHeaders(): Record<string, string> {
  const token = getAdminToken();
  return token ? { "x-admin-token": token } : {};
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: BookingCreateInput) => {
      const validated = api.bookings.create.input.parse(input);
      const res = await apiRequest(
        api.bookings.create.method,
        api.bookings.create.path,
        validated,
      );

      if (res.status === 201) {
        return parseWithLogging(
          api.bookings.create.responses[201],
          await res.json(),
          "bookings.create 201",
        );
      }

      if (res.status === 400) {
        const err = parseWithLogging(
          api.bookings.create.responses[400],
          await res.json(),
          "bookings.create 400",
        );
        throw new Error(err.message);
      }

      throw new Error("Failed to create booking");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bookings.list.path] });
      queryClient.invalidateQueries({
        queryKey: [api.admin.stats.path],
      });
    },
  });
}

export function useBookings() {
  return useQuery({
    queryKey: [api.bookings.list.path],
    queryFn: async () => {
      const res = await fetch(api.bookings.list.path, {
        credentials: "include",
        headers: adminHeaders(),
      });
      if (res.status === 401 || res.status === 403) {
        throw new Error("Session expired. Please log in again.");
      }
      if (!res.ok) throw new Error("Failed to fetch bookings");
      const json = await res.json();
      return parseWithLogging(
        api.bookings.list.responses[200],
        json,
        "bookings.list 200",
      );
    },
  });
}

export function useAvailability(date: Date | undefined) {
  const dateStr = date
    ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
    : null;

  return useQuery({
    queryKey: [api.bookings.availability.path, dateStr],
    queryFn: async () => {
      const res = await fetch(
        `${api.bookings.availability.path}?date=${dateStr}`,
      );
      if (!res.ok) throw new Error("Failed to fetch availability");
      const json = await res.json();
      return parseWithLogging(
        api.bookings.availability.responses[200],
        json,
        "bookings.availability 200",
      );
    },
    enabled: !!dateStr,
  });
}

export function useLookupBooking() {
  return useMutation({
    mutationFn: async (input: BookingLookupInput) => {
      const validated = api.bookings.lookup.input.parse(input);
      const res = await apiRequest(
        api.bookings.lookup.method,
        api.bookings.lookup.path,
        validated,
      );

      if (res.status === 200) {
        return parseWithLogging(
          api.bookings.lookup.responses[200],
          await res.json(),
          "bookings.lookup 200",
        );
      }

      if (res.status === 404 || res.status === 403) {
        const err = parseWithLogging(
          api.bookings.lookup.responses[404],
          await res.json(),
          "bookings.lookup 404",
        );
        throw new Error(err.message);
      }

      throw new Error("Failed to find booking");
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      reason,
      phone,
    }: {
      id: string;
      reason?: string;
      phone?: string;
    }) => {
      const url = buildUrl(api.bookings.cancel.path, { id });
      const body: BookingCancelInput = { reason };
      if (phone && !getAdminToken()) body.phone = phone;

      const res = await apiRequest(api.bookings.cancel.method, url, body);

      if (res.status === 200) {
        return parseWithLogging(
          api.bookings.cancel.responses[200],
          await res.json(),
          "bookings.cancel 200",
        );
      }

      if (
        res.status === 400 ||
        res.status === 403 ||
        res.status === 404
      ) {
        const err = parseWithLogging(
          api.bookings.cancel.responses[403],
          await res.json(),
          `bookings.cancel ${res.status}`,
        );
        throw new Error(err.message);
      }

      throw new Error("Failed to cancel booking");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bookings.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.bookings.lookup.path] });
      queryClient.invalidateQueries({ queryKey: [api.admin.stats.path] });
    },
  });
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: string;
      input: BookingUpdateInput;
    }) => {
      const validated = api.bookings.update.input.parse(input);
      const url = buildUrl(api.bookings.update.path, { id });

      const res = await apiRequest(
        api.bookings.update.method,
        url,
        validated,
        adminHeaders(),
      );

      if (res.status === 200) {
        return parseWithLogging(
          api.bookings.update.responses[200],
          await res.json(),
          "bookings.update 200",
        );
      }

      if (res.status === 404) {
        const err = parseWithLogging(
          api.bookings.update.responses[404],
          await res.json(),
          "bookings.update 404",
        );
        throw new Error(err.message);
      }

      throw new Error("Failed to update booking");
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.bookings.list.path] });
      queryClient.invalidateQueries({
        queryKey: [api.bookings.get.path, variables.id],
      });
      queryClient.invalidateQueries({ queryKey: [api.admin.stats.path] });
    },
  });
}

export function useAdminStats() {
  return useQuery({
    queryKey: [api.admin.stats.path],
    queryFn: async () => {
      const res = await fetch(api.admin.stats.path, {
        credentials: "include",
        headers: adminHeaders(),
      });
      if (res.status === 401 || res.status === 403) {
        throw new Error("Session expired. Please log in again.");
      }
      if (!res.ok) throw new Error("Failed to load dashboard stats");
      const json = await res.json();
      return parseWithLogging(
        api.admin.stats.responses[200],
        json,
        "admin.stats 200",
      ) as AdminStatsResponse;
    },
  });
}
