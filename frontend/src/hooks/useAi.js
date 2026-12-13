import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { aiApi, profileApi } from "../api/ai";

// Profile (CV, headline, links, skills, review, weekly goal…). The cache keeps { profile }.
export function useProfile() {
  return useQuery({ queryKey: ["profile"], queryFn: profileApi.get, select: (d) => d.profile });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: profileApi.update, // any profile field(s)
    onSuccess: (data) => {
      qc.setQueryData(["profile"], data);
      qc.invalidateQueries({ queryKey: ["applications", "stats"] }); // the weekly goal is in the stats
    },
  });
}

// AI on the CV: the server saves the result and returns the new profile
function useCvAi(call) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: call, onSuccess: (data) => qc.setQueryData(["profile"], data) });
}
export const useExtractSkills = () => useCvAi(aiApi.extractSkills);
export const useReviewCv = () => useCvAi(aiApi.reviewCv);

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
