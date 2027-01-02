import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import api from "../api/axiosConfig";
import MatchAnalyze from "../pages/MatchAnalyze.jsx";

const pdf = (size) => {
  const file = new File(["%PDF"], "cv.pdf", { type: "application/pdf" });
  if (size) Object.defineProperty(file, "size", { value: size });
  return file;
};

const upload = (file) =>
  userEvent.upload(screen.getByLabelText(/upload your resume/i), file);

async function fillBoth() {
  await userEvent.type(screen.getByLabelText("Resume text"), "Java developer");
  await userEvent.type(screen.getByLabelText("Job description"), "Need Java and Docker");
}

const click = (name) => userEvent.click(screen.getByRole("button", { name }));

describe("PDF upload", () => {
  it("fills the resume box with the extracted text", async () => {
    const post = vi.spyOn(api, "post").mockResolvedValue({
      data: { fileName: "cv.pdf", rawText: "Java developer" },
    });
    render(<MatchAnalyze />);
    await upload(pdf());

    expect(screen.getByLabelText("Resume text")).toHaveValue("Java developer");
    expect(post).toHaveBeenCalledWith("/resume/upload", expect.any(FormData));
  });

  it("rejects files over 5 MB without calling the server", async () => {
    const post = vi.spyOn(api, "post");
    render(<MatchAnalyze />);
    await upload(pdf(6 * 1024 * 1024));

    expect(screen.getByText(/maximum size is 5 mb/i)).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it("explains what to do for a scanned PDF", async () => {
    vi.spyOn(api, "post").mockResolvedValue({ data: { fileName: "cv.pdf", rawText: "  " } });
    render(<MatchAnalyze />);
    await upload(pdf());

    expect(screen.getByText(/may be a scanned image/i)).toBeInTheDocument();
  });
});

describe("analysis", () => {
  it("needs both inputs", async () => {
    const post = vi.spyOn(api, "post");
    render(<MatchAnalyze />);
    await click("Analyze (Keyword)");

    expect(screen.getByText(/add your resume and the job description/i)).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it("shows keyword results", async () => {
    const post = vi.spyOn(api, "post").mockResolvedValue({
      data: {
        jdSkillsFound: ["java", "docker"],
        matchedSkills: ["java"],
        missingSkills: ["docker"],
        matchPercentage: 50,
      },
    });
    render(<MatchAnalyze />);
    await fillBoth();
    await click("Analyze (Keyword)");

    expect(screen.getByText("1 of 2 JD skills found in the resume.")).toBeInTheDocument();
    expect(screen.getByText("docker")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith("/match/analyze", {
      resumeText: "Java developer",
      jobDescription: "Need Java and Docker",
    });
  });

  it("suggests AI when no tech skills are found", async () => {
    vi.spyOn(api, "post").mockResolvedValue({
      data: { jdSkillsFound: [], matchedSkills: [], missingSkills: [], matchPercentage: 0 },
    });
    render(<MatchAnalyze />);
    await fillBoth();
    await click("Analyze (Keyword)");

    expect(screen.getByText(/try analyze \(ai\)/i)).toBeInTheDocument();
  });

  it("shows the AI report", async () => {
    const post = vi.spyOn(api, "post").mockResolvedValue({
      data: {
        score: 72,
        summary: "Good fit",
        strengths: [{ title: "Java", detail: "Solid projects" }],
        gaps: [{ title: "Docker", detail: "Not mentioned" }],
        fixes: ["Add a Docker project"],
      },
    });
    render(<MatchAnalyze />);
    await fillBoth();
    await click("Analyze (AI)");

    expect(screen.getByRole("img", { name: "Match score 72 out of 100" })).toBeInTheDocument();
    for (const text of ["Good fit", "Solid projects", "Not mentioned", "Add a Docker project"]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    expect(post).toHaveBeenCalledWith("/match/ai-analyze", expect.any(Object));
  });

  it("shows the server message when AI analysis fails", async () => {
    vi.spyOn(api, "post").mockRejectedValue({ response: { data: "AI limit reached" } });
    render(<MatchAnalyze />);
    await fillBoth();
    await click("Analyze (AI)");

    expect(screen.getByText("AI limit reached")).toBeInTheDocument();
  });
});
