import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";
import { getAdminToken } from "@/hooks/use-bookings";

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

function adminHeaders(): Record<string, string> {
  const token = getAdminToken();
  return token ? { "x-admin-token": token } : {};
}

export function useCreateContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: z.infer<typeof api.contact.create.input>) => {
      const validated = api.contact.create.input.parse(input);
      const res = await apiRequest(
        api.contact.create.method,
        api.contact.create.path,
        validated,
      );

      if (res.status === 201) {
        return parseWithLogging(
          api.contact.create.responses[201],
          await res.json(),
          "contact.create 201",
        );
      }

      if (res.status === 400) {
        const err = parseWithLogging(
          api.contact.create.responses[400],
          await res.json(),
          "contact.create 400",
        );
        throw new Error(err.message);
      }

      throw new Error("Failed to submit contact form");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.contact.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.admin.stats.path] });
    },
  });
}

export function useContacts() {
  return useQuery({
    queryKey: [api.contact.list.path],
    queryFn: async () => {
      const res = await fetch(api.contact.list.path, {
        credentials: "include",
        headers: adminHeaders(),
      });
      if (res.status === 401 || res.status === 403) {
        throw new Error("Session expired. Please log in again.");
      }
      if (!res.ok) throw new Error("Failed to fetch contacts");
      const json = await res.json();
      return parseWithLogging(
        api.contact.list.responses[200],
        json,
        "contact.list 200",
      );
    },
  });
}

export function useSetContactHandled() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, handled }: { id: string; handled: boolean }) => {
      const url = buildUrl(api.contact.setHandled.path, { id });
      const res = await apiRequest(
        api.contact.setHandled.method,
        url,
        { handled },
        adminHeaders(),
      );

      if (res.status === 200) {
        return parseWithLogging(
          api.contact.setHandled.responses[200],
          await res.json(),
          "contact.setHandled 200",
        );
      }

      if (res.status === 404) {
        const err = parseWithLogging(
          api.contact.setHandled.responses[404],
          await res.json(),
          "contact.setHandled 404",
        );
        throw new Error(err.message);
      }

      throw new Error("Failed to update contact");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.contact.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.admin.stats.path] });
    },
  });
}

export function useDeleteContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const url = buildUrl(api.contact.delete.path, { id });
      const res = await apiRequest(
        api.contact.delete.method,
        url,
        undefined,
        adminHeaders(),
      );

      if (res.status === 200) {
        return parseWithLogging(
          api.contact.delete.responses[200],
          await res.json(),
          "contact.delete 200",
        );
      }

      if (res.status === 404) {
        const err = parseWithLogging(
          api.contact.delete.responses[404],
          await res.json(),
          "contact.delete 404",
        );
        throw new Error(err.message);
      }

      throw new Error("Failed to delete contact");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.contact.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.admin.stats.path] });
    },
  });
}
