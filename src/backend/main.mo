import Principal "mo:base/Principal";
import Array "mo:base/Array";
import Time "mo:base/Time";
import Text "mo:base/Text";
import Nat "mo:base/Nat";
import HashMap "mo:base/HashMap";
import Iter "mo:base/Iter";

persistent actor {

  // ─── Types ────────────────────────────────────────────────────────────────

  public type ResumeId = Nat;
  public type JobDescId = Nat;
  public type AnalysisId = Nat;

  public type Resume = {
    id : ResumeId;
    owner : Principal;
    filename : Text;
    blobId : Text;
    resumeText : Text;
    uploadedAt : Int;
  };

  public type JobDescription = {
    id : JobDescId;
    owner : Principal;
    title : Text;
    company : Text;
    description : Text;
    createdAt : Int;
  };

  public type AnalysisResult = {
    id : AnalysisId;
    resumeId : ResumeId;
    owner : Principal;
    overallScore : Nat;
    skills : [Text];
    formattingTips : [Text];
    atsRating : Text;
    skillsMatchPercent : Nat;
    createdAt : Int;
  };

  public type CompatibilityResult = {
    id : AnalysisId;
    resumeId : ResumeId;
    jobDescId : JobDescId;
    owner : Principal;
    matchPercent : Nat;
    matchedSkills : [Text];
    missingSkills : [Text];
    recommendation : Text;
    createdAt : Int;
  };

  // ─── Stable Storage ───────────────────────────────────────────────────────

  stable var nextResumeId : Nat = 0;
  stable var nextJobDescId : Nat = 0;
  stable var nextAnalysisId : Nat = 0;
  stable var nextCompatId : Nat = 0;

  stable var resumeEntries : [(Nat, Resume)] = [];
  stable var jobDescEntries : [(Nat, JobDescription)] = [];
  stable var analysisEntries : [(Nat, AnalysisResult)] = [];
  stable var compatEntries : [(Nat, CompatibilityResult)] = [];

  // ─── Runtime HashMaps ─────────────────────────────────────────────────────

  func natHash(n : Nat) : Nat32 { Text.hash(Nat.toText(n)) };

  transient var resumes = HashMap.fromIter<Nat, Resume>(resumeEntries.vals(), 16, Nat.equal, natHash);
  transient var jobDescs = HashMap.fromIter<Nat, JobDescription>(jobDescEntries.vals(), 16, Nat.equal, natHash);
  transient var analyses = HashMap.fromIter<Nat, AnalysisResult>(analysisEntries.vals(), 16, Nat.equal, natHash);
  transient var compatResults = HashMap.fromIter<Nat, CompatibilityResult>(compatEntries.vals(), 16, Nat.equal, natHash);

  // ─── Upgrade Hooks ────────────────────────────────────────────────────────

  system func preupgrade() {
    resumeEntries := Iter.toArray(resumes.entries());
    jobDescEntries := Iter.toArray(jobDescs.entries());
    analysisEntries := Iter.toArray(analyses.entries());
    compatEntries := Iter.toArray(compatResults.entries());
  };

  system func postupgrade() {
    resumeEntries := [];
    jobDescEntries := [];
    analysisEntries := [];
    compatEntries := [];
  };

  // ─── Resumes ──────────────────────────────────────────────────────────────

  public shared(msg) func saveResume(filename : Text, blobId : Text, resumeText : Text) : async ResumeId {
    let id = nextResumeId;
    nextResumeId += 1;
    resumes.put(id, { id; owner = msg.caller; filename; blobId; resumeText; uploadedAt = Time.now() });
    id
  };

  public shared(msg) func getMyResumes() : async [Resume] {
    let caller = msg.caller;
    Array.filter<Resume>(Iter.toArray(resumes.vals()), func(r) { r.owner == caller })
  };

  public shared(msg) func deleteResume(id : ResumeId) : async Bool {
    switch (resumes.get(id)) {
      case (?r) {
        if (r.owner == msg.caller) { resumes.delete(id); true } else { false }
      };
      case null { false };
    }
  };

  // ─── Job Descriptions ─────────────────────────────────────────────────────

  public shared(msg) func saveJobDescription(title : Text, company : Text, description : Text) : async JobDescId {
    let id = nextJobDescId;
    nextJobDescId += 1;
    jobDescs.put(id, { id; owner = msg.caller; title; company; description; createdAt = Time.now() });
    id
  };

  public shared(msg) func getMyJobDescriptions() : async [JobDescription] {
    let caller = msg.caller;
    Array.filter<JobDescription>(Iter.toArray(jobDescs.vals()), func(j) { j.owner == caller })
  };

  public shared(msg) func deleteJobDescription(id : JobDescId) : async Bool {
    switch (jobDescs.get(id)) {
      case (?j) {
        if (j.owner == msg.caller) { jobDescs.delete(id); true } else { false }
      };
      case null { false };
    }
  };

  // ─── Analysis Results ─────────────────────────────────────────────────────

  public shared(msg) func saveAnalysis(
    resumeId : ResumeId,
    overallScore : Nat,
    skills : [Text],
    formattingTips : [Text],
    atsRating : Text,
    skillsMatchPercent : Nat
  ) : async AnalysisId {
    let id = nextAnalysisId;
    nextAnalysisId += 1;
    analyses.put(id, { id; resumeId; owner = msg.caller; overallScore; skills; formattingTips; atsRating; skillsMatchPercent; createdAt = Time.now() });
    id
  };

  public shared(msg) func getMyAnalyses() : async [AnalysisResult] {
    let caller = msg.caller;
    Array.filter<AnalysisResult>(Iter.toArray(analyses.vals()), func(a) { a.owner == caller })
  };

  // ─── Compatibility Results ────────────────────────────────────────────────

  public shared(msg) func saveCompatibility(
    resumeId : ResumeId,
    jobDescId : JobDescId,
    matchPercent : Nat,
    matchedSkills : [Text],
    missingSkills : [Text],
    recommendation : Text
  ) : async AnalysisId {
    let id = nextCompatId;
    nextCompatId += 1;
    compatResults.put(id, { id; resumeId; jobDescId; owner = msg.caller; matchPercent; matchedSkills; missingSkills; recommendation; createdAt = Time.now() });
    id
  };

  public shared(msg) func getMyCompatibilityResults() : async [CompatibilityResult] {
    let caller = msg.caller;
    Array.filter<CompatibilityResult>(Iter.toArray(compatResults.vals()), func(c) { c.owner == caller })
  };

};
