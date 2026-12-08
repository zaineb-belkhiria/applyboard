import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { applicationsApi } from "../api/applications";

// The "key" names a piece of cached data. Everything about applications starts with "applications".
const KEY = ["applications"];

// READ: one page of the list, for given filters
// Each combination of filters is cached separately: ["applications", "list", { q, status, … }]
export function useApplications(params = {}) {
  return useQuery({
    queryKey: [...KEY, "list", params],
    queryFn: () => applicationsApi.list(params), // → { applications, page, limit, total, pages }
    placeholderData: keepPreviousData, // keep showing the old page while the new one loads (no flicker)
  });
}

// READ: one application
export function useApplication(id) {
  return useQuery({
    queryKey: [...KEY, id],
    queryFn: () => applicationsApi.get(id).then((d) => d.application),
    enabled: Boolean(id), // don't ask without an id
  });
}

// CREATE
export function useCreateApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => applicationsApi.create(data).then((d) => d.application),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }), // the list is out of date → refetch
  });
}

// UPDATE
export function useUpdateApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => applicationsApi.update(id, data).then((d) => d.application),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

// DELETE
export function useDeleteApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => applicationsApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}