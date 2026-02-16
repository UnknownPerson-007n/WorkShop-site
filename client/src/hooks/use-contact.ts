import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ContactCreateInput } from "@shared/routes";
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

export function useCreateContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ContactCreateInput) => {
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

      // apiRequest throws for non-ok, but keep defensive:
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
    },
  });
}

export function useContacts() {
  return useQuery({
    queryKey: [api.contact.list.path],
    queryFn: async () => {
      const adminToken = getAdminToken();
      const headers: HeadersInit = {};
      if (adminToken) {
        (headers as any)["x-admin-token"] = adminToken;
      }
      const res = await fetch(api.contact.list.path, {
        credentials: "include",
        headers,
      });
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
