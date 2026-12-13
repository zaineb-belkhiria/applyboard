import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { aiApi, profileApi } from "../api/ai";

// Profile (the CV text)
export function useProfile() {
  return useQuery({ queryKey: ["profile"], queryFn: profileApi.get });
}
export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: profileApi.update, // { cvText } and/or { weeklyGoal }
    onSuccess: (data) => {
      qc.setQueryData(["profile"], data);
      qc.invalidateQueries({ queryKey: ["applications", "stats"] }); // the weekly goal is in the stats
    },
  });
}

// Analyze / cover letter: the server returns the updated application → put it straight in the cache
function useAiAction(call) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: call,
    onSuccess: ({ application }) => qc.setQueryData(["applications", application._id], application),
  });
}
export const useAnalyze = () => useAiAction((id) => aiApi.analyze(id));
export const useCoverLetter = () => useAiAction(({ id, language }) => aiApi.coverLetter(id, language));
