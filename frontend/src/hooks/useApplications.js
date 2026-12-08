import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { applicationsApi } from "../api/applications";

// The "key" names a piece of cached data. Everything about applications starts with "applications".
const KEY = ["applications"];

// READ: the list
export function useApplications() {
  return useQuery({
    queryKey: KEY,
    queryFn: () => applicationsApi.list().then((d) => d.applications),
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
