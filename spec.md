# Resume Analysis Tool

## Current State
New project. Only scaffolding exists (empty Motoko actor, no frontend pages).

## Requested Changes (Diff)

### Add
- Resume upload (PDF/text file) via blob storage
- Resume text extraction and storage
- Job description input (text field)
- AI-powered analysis of resume: skills extraction, formatting feedback, overall score
- Job compatibility analysis: compare resume vs job description, produce match score and gap analysis
- Analysis results dashboard: skill tags, scores, formatting tips, compatibility breakdown
- History of past analyses stored per user session
- Authorization so users can manage their own resumes and analyses

### Modify
- Nothing (new project)

### Remove
- Nothing

## Implementation Plan
1. Select components: authorization, blob-storage, http-outcalls
2. Generate Motoko backend:
   - Store uploaded resume metadata (filename, blobId, uploadedAt)
   - Store job descriptions linked to a resume
   - Store analysis results (skills, formatting feedback, compatibility score, gap analysis)
   - CRUD for resumes and analyses
   - HTTP outcall to OpenAI (or mock analysis) for generating feedback
3. Build frontend:
   - Landing/upload page: drag-and-drop resume upload
   - Analysis results view: skill tags, scores, formatting feedback cards
   - Job comparison section: paste job description, view compatibility score and gaps
   - History sidebar or list of past uploads
