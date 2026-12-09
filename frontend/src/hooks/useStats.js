import { useQuery } from "@tanstack/react-query";
import { applicationsApi } from "../api/applications";

// Dashboard numbers. The key starts with "applications" → refreshed after every create/update/move/delete
export function useStats() {
  return useQuery({
    queryKey: ["applications", "stats"],
    queryFn: applicationsApi.stats,
  });
}