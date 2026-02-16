import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  api,
  buildUrl,
  type BookingCreateInput,
  type BookingUpdateInput,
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

function getAdminToken(): string | null {
  // Get admin password from localStorage if authenticated
  const token = localStorage.getItem("adminToken");
  return token ? localStorage.getItem("admin_password") || token : null;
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
    },
  });
}

export function useBookings() {
  return useQuery({
    queryKey: [api.bookings.list.path],
    queryFn: async () => {
      const adminToken = getAdminToken();
      const headers: HeadersInit = {};
      if (adminToken) {
        (headers as any)["x-admin-token"] = adminToken;
      }
      const res = await fetch(api.bookings.list.path, {
        credentials: "include",
        headers,
      });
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

export function useBooking(id: string) {
  return useQuery({
    queryKey: [api.bookings.get.path, id],
    queryFn: async () => {
      const adminToken = getAdminToken();
      const headers: HeadersInit = {};
      if (adminToken) {
        (headers as any)["x-admin-token"] = adminToken;
      }
      const url = buildUrl(api.bookings.get.path, { id });
      const res = await fetch(url, {
        credentials: "include",
        headers,
      });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch booking");
      const json = await res.json();
      return parseWithLogging(
        api.bookings.get.responses[200],
        json,
        "bookings.get 200",
      );
    },
    enabled: !!id,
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
      const adminToken = getAdminToken();
      const headers = adminToken ? { "x-admin-token": adminToken } : {};

      const res = await apiRequest(
        api.bookings.update.method,
        url,
        validated,
        headers,
      );

      if (res.status === 200) {
        return parseWithLogging(
          api.bookings.update.responses[200],
          await res.json(),
          "bookings.update 200",
        );
      }

      if (res.status === 400) {
        const err = parseWithLogging(
          api.bookings.update.responses[400],
          await res.json(),
          "bookings.update 400",
        );
        throw new Error(err.message);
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
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason?: string }) => {
      const url = buildUrl(api.bookings.cancel.path, { id });
      const res = await apiRequest(api.bookings.cancel.method, url, { reason });

      if (res.status === 200) {
        return parseWithLogging(
          api.bookings.cancel.responses[200],
          await res.json(),
          "bookings.cancel 200",
        );
      }

      if (res.status === 400) {
        const err = parseWithLogging(
          api.bookings.cancel.responses[400],
          await res.json(),
          "bookings.cancel 400",
        );
        throw new Error(err.message);
      }

      if (res.status === 404) {
        const err = parseWithLogging(
          api.bookings.cancel.responses[404],
          await res.json(),
          "bookings.cancel 404",
        );
        throw new Error(err.message);
      }

      throw new Error("Failed to cancel booking");
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.bookings.list.path] });
      queryClient.invalidateQueries({
        queryKey: [api.bookings.get.path, variables.id],
      });
    },
  });
}
