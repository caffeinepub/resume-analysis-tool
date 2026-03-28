import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
  __kind__: "Some";
  value: T;
}
export interface None {
  __kind__: "None";
}
export type Option<T> = Some<T> | None;

export interface Resume {
  id: bigint;
  owner: Principal;
  filename: string;
  blobId: string;
  resumeText: string;
  uploadedAt: bigint;
}

export interface JobDescription {
  id: bigint;
  owner: Principal;
  title: string;
  company: string;
  description: string;
  createdAt: bigint;
}

export interface AnalysisResult {
  id: bigint;
  resumeId: bigint;
  owner: Principal;
  overallScore: bigint;
  skills: string[];
  formattingTips: string[];
  atsRating: string;
  skillsMatchPercent: bigint;
  createdAt: bigint;
}

export interface CompatibilityResult {
  id: bigint;
  resumeId: bigint;
  jobDescId: bigint;
  owner: Principal;
  matchPercent: bigint;
  matchedSkills: string[];
  missingSkills: string[];
  recommendation: string;
  createdAt: bigint;
}

export interface backendInterface {
  saveResume(filename: string, blobId: string, resumeText: string): Promise<bigint>;
  getMyResumes(): Promise<Resume[]>;
  deleteResume(id: bigint): Promise<boolean>;

  saveJobDescription(title: string, company: string, description: string): Promise<bigint>;
  getMyJobDescriptions(): Promise<JobDescription[]>;
  deleteJobDescription(id: bigint): Promise<boolean>;

  saveAnalysis(
    resumeId: bigint,
    overallScore: bigint,
    skills: string[],
    formattingTips: string[],
    atsRating: string,
    skillsMatchPercent: bigint
  ): Promise<bigint>;
  getMyAnalyses(): Promise<AnalysisResult[]>;

  saveCompatibility(
    resumeId: bigint,
    jobDescId: bigint,
    matchPercent: bigint,
    matchedSkills: string[],
    missingSkills: string[],
    recommendation: string
  ): Promise<bigint>;
  getMyCompatibilityResults(): Promise<CompatibilityResult[]>;
}
