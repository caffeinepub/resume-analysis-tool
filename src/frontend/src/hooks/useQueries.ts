import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AnalysisResult,
  CompatibilityResult,
  JobDescription,
  Resume,
} from "../backend.d";
import { useActor } from "./useActor";

export function useMyResumes() {
  const { actor, isFetching } = useActor();
  return useQuery<Resume[]>({
    queryKey: ["myResumes"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyResumes();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyAnalyses() {
  const { actor, isFetching } = useActor();
  return useQuery<AnalysisResult[]>({
    queryKey: ["myAnalyses"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyAnalyses();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyJobDescriptions() {
  const { actor, isFetching } = useActor();
  return useQuery<JobDescription[]>({
    queryKey: ["myJobDescriptions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyJobDescriptions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyCompatibilityResults() {
  const { actor, isFetching } = useActor();
  return useQuery<CompatibilityResult[]>({
    queryKey: ["myCompatibilityResults"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyCompatibilityResults();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveResumeMutation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      filename: string;
      blobId: string;
      resumeText: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveResume(
        params.filename,
        params.blobId,
        params.resumeText,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myResumes"] });
    },
  });
}

export function useSaveAnalysisMutation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      resumeId: bigint;
      overallScore: number;
      skills: string[];
      formattingTips: string[];
      atsRating: string;
      skillsMatchPercent: number;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveAnalysis(
        params.resumeId,
        BigInt(params.overallScore),
        params.skills,
        params.formattingTips,
        params.atsRating,
        BigInt(params.skillsMatchPercent),
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myAnalyses"] });
    },
  });
}

export function useSaveJobDescriptionMutation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      title: string;
      company: string;
      description: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveJobDescription(
        params.title,
        params.company,
        params.description,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myJobDescriptions"] });
    },
  });
}

export function useSaveCompatibilityMutation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      resumeId: bigint;
      jobDescId: bigint;
      matchPercent: number;
      matchedSkills: string[];
      missingSkills: string[];
      recommendation: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveCompatibility(
        params.resumeId,
        params.jobDescId,
        BigInt(params.matchPercent),
        params.matchedSkills,
        params.missingSkills,
        params.recommendation,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myCompatibilityResults"] });
    },
  });
}

export function useDeleteResumeMutation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteResume(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myResumes"] });
      queryClient.invalidateQueries({ queryKey: ["myAnalyses"] });
    },
  });
}
