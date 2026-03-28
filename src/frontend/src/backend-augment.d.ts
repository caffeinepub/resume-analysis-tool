// Type augmentation for the generated backend module
import type {
  AnalysisResult,
  CompatibilityResult,
  JobDescription,
  Resume,
} from "./backend.d";

declare module "./backend" {
  // Augment the interface (used as type param in useActor)
  interface backendInterface {
    _initializeAccessControlWithSecret(token: string): Promise<void>;
    saveResume(
      filename: string,
      blobId: string,
      resumeText: string,
    ): Promise<bigint>;
    getMyResumes(): Promise<Resume[]>;
    deleteResume(id: bigint): Promise<boolean>;
    saveJobDescription(
      title: string,
      company: string,
      description: string,
    ): Promise<bigint>;
    getMyJobDescriptions(): Promise<JobDescription[]>;
    deleteJobDescription(id: bigint): Promise<boolean>;
    saveAnalysis(
      resumeId: bigint,
      overallScore: bigint,
      skills: string[],
      formattingTips: string[],
      atsRating: string,
      skillsMatchPercent: bigint,
    ): Promise<bigint>;
    getMyAnalyses(): Promise<AnalysisResult[]>;
    saveCompatibility(
      resumeId: bigint,
      jobDescId: bigint,
      matchPercent: bigint,
      matchedSkills: string[],
      missingSkills: string[],
      recommendation: string,
    ): Promise<bigint>;
    getMyCompatibilityResults(): Promise<CompatibilityResult[]>;
  }

  // Augment the Backend class instance type (allows Backend to satisfy backendInterface)
  interface Backend {
    _initializeAccessControlWithSecret(token: string): Promise<void>;
    saveResume(
      filename: string,
      blobId: string,
      resumeText: string,
    ): Promise<bigint>;
    getMyResumes(): Promise<Resume[]>;
    deleteResume(id: bigint): Promise<boolean>;
    saveJobDescription(
      title: string,
      company: string,
      description: string,
    ): Promise<bigint>;
    getMyJobDescriptions(): Promise<JobDescription[]>;
    deleteJobDescription(id: bigint): Promise<boolean>;
    saveAnalysis(
      resumeId: bigint,
      overallScore: bigint,
      skills: string[],
      formattingTips: string[],
      atsRating: string,
      skillsMatchPercent: bigint,
    ): Promise<bigint>;
    getMyAnalyses(): Promise<AnalysisResult[]>;
    saveCompatibility(
      resumeId: bigint,
      jobDescId: bigint,
      matchPercent: bigint,
      matchedSkills: string[],
      missingSkills: string[],
      recommendation: string,
    ): Promise<bigint>;
    getMyCompatibilityResults(): Promise<CompatibilityResult[]>;
  }
}
