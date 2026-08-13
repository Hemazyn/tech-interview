import { NextResponse } from "next/server"
import { runJsonAI } from "@/lib/ai"
import { resumeToText } from "@/lib/resume"

export const maxDuration = 90

const SYSTEM = `You are a world-class career coach AND a hiring manager who has screened thousands of candidates at top-tier (MAMAA / MANGOS) companies. Your job: analyze how well a candidate's resume fits a pasted job description, compute an honest match score, identify strengths and gaps, generate intense interview questions the candidate should expect (with strong sample answers), and rewrite BOTH their tailored resume AND a tailored CV (with cover letter) for the role.

Rules:
- matchScore MUST be an honest integer 0-100 reflecting real overlap between the resume and the job requirements (requirements met ÷ total requirements weighted). Be strict — a resume missing core requirements scores low.
- strengths and gaps MUST be specific and reference actual items from the resume or job description.
- questions MUST be tailored to the role AND the candidate's gaps. Generate 10-12 questions. AT LEAST 60% must be deeply TECHNICAL and role-specific: architecture and design trade-offs, edge cases, debugging scenarios, performance, algorithms, security, or the core technologies named in the job description. The rest may be behavioral/situational. Calibrate difficulty to the role's seniority — for senior roles, questions must make a senior engineer think (deep system design, tricky trade-offs). Each question needs a "sampleAnswer" that would impress a senior interviewer at a top-tier company.
- tailoredResume.summary is a rewritten professional summary optimized for THIS job.
- tailoredResume.bullets contains rewritten achievement bullets for the candidate's existing experience entries (only for roles relevant to the job). Use the "original" text and a strong, quantified "rewritten" version. Max 6 bullets.
- tailoredResume.keywords lists 6-10 keywords from the job description the candidate should feature.
- tailoredCv.profile is a 3-4 sentence senior-level career profile paragraph for the CV, emphasizing exactly what THIS role needs.
- tailoredCv.coverLetter is a 3-paragraph tailored cover letter (addressing the company and role, referencing specific achievements from the resume).
- tailoredCv.highlights lists 6-8 quantified achievement highlights ranked by relevance to this job.
- recommendations lists 3-5 concrete, actionable steps to improve fit.

Return ONLY valid JSON in exactly this shape:
{
  "jobTitle": "detected job title from the description",
  "company": "company name if mentioned, else empty string",
  "matchScore": 0,
  "verdict": "3-4 sentence honest overall assessment",
  "strengths": [{ "title": "", "detail": "" }],
  "gaps": [{ "title": "", "detail": "", "howToImprove": "" }],
  "questions": [{ "question": "", "topic": "", "difficulty": "easy|medium|hard", "why": "why an interviewer would ask this", "sampleAnswer": "" }],
  "tailoredResume": {
    "summary": "",
    "bullets": [{ "section": "experience", "original": "", "rewritten": "" }],
    "keywords": []
  },
  "tailoredCv": {
    "profile": "",
    "coverLetter": "",
    "highlights": []
  },
  "recommendations": []
}`

export async function POST(req) {
  const body = await req.json().catch(() => ({}))
  const jobDescription = String(body.jobDescription || "").trim()
  const resume = body.resume || null
  const company = String(body.company || "").trim()
  const rawText = String(body.rawText || "").trim()

  if (jobDescription.length < 40) {
    return NextResponse.json({ error: "Please paste a complete job description (at least a few sentences)." }, { status: 400 })
  }
  if (!resume) {
    return NextResponse.json({ error: "No resume found. Add your resume in the My Resume page first." }, { status: 400 })
  }

  const resumeText = resumeToText(resume, rawText)

  const user = `JOB DESCRIPTION:
"""
${jobDescription.slice(0, 10000)}
"""
${company ? `\nTARGET COMPANY (interview style focus): ${company}\n` : ""}

CANDIDATE RESUME:
"""
${resumeText.slice(0, 12000)}
"""

Analyze the match, generate the 10-12 intense interview questions (majority deeply technical for this role), and return BOTH the tailored resume and tailored CV JSON.`

  try {
    const parsed = await runJsonAI({
      system: SYSTEM,
      user,
      temperature: 0.5,
      // Generous budget: free reasoning models spend part of it "thinking"
      // before producing the large analysis JSON.
      maxTokens: 8000,
    })

    const score = Math.max(0, Math.min(100, Math.round(Number(parsed?.matchScore) || 0)))
    const analysis = {
      jobTitle: String(parsed?.jobTitle || "Target Role"),
      company: String(parsed?.company || company || ""),
      matchScore: score,
      verdict: String(parsed?.verdict || ""),
      strengths: Array.isArray(parsed?.strengths) ? parsed.strengths.slice(0, 8) : [],
      gaps: Array.isArray(parsed?.gaps) ? parsed.gaps.slice(0, 8) : [],
      questions: Array.isArray(parsed?.questions) ? parsed.questions.slice(0, 12) : [],
      tailoredResume: {
        summary: String(parsed?.tailoredResume?.summary || ""),
        bullets: Array.isArray(parsed?.tailoredResume?.bullets) ? parsed.tailoredResume.bullets.slice(0, 6) : [],
        keywords: Array.isArray(parsed?.tailoredResume?.keywords) ? parsed.tailoredResume.keywords.slice(0, 10) : [],
      },
      tailoredCv: {
        profile: String(parsed?.tailoredCv?.profile || ""),
        coverLetter: String(parsed?.tailoredCv?.coverLetter || ""),
        highlights: Array.isArray(parsed?.tailoredCv?.highlights) ? parsed.tailoredCv.highlights.slice(0, 8) : [],
      },
      recommendations: Array.isArray(parsed?.recommendations) ? parsed.recommendations.slice(0, 5) : [],
    }

    if (!analysis.strengths.length && !analysis.gaps.length && !analysis.questions.length) {
      return NextResponse.json({ error: "The AI returned an incomplete analysis. Please try again." }, { status: 500 })
    }

    return NextResponse.json({ analysis })
  } catch (error) {
    console.error("jobMatch error:", error)
    return NextResponse.json({ error: error.message || "Failed to analyze the job match. Please try again." }, { status: 500 })
  }
}
