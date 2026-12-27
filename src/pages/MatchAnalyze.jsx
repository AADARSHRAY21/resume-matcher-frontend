import { useState } from "react";
import api from "../api/axiosConfig";
import errorMessage from "../api/errorMessage";
import Card from "../components/ui/Card.jsx";
import Textarea from "../components/ui/Textarea.jsx";
import Button from "../components/ui/Button.jsx";
import Loader from "../components/ui/Loader.jsx";
import MatchResultsKeyword from "../components/results/MatchResultsKeyword.jsx";
import MatchResultsAI from "../components/results/MatchResultsAI.jsx";

function MatchAnalyze() {
  const [fileName, setFileName] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null); // { type, data }
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null); // "upload" | "keyword" | "ai" | null

  const handleFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // lets you pick the same file again
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
  setError("File is too large. Maximum size is 5 MB.");
  return;
}
    setError(null);
    setResult(null);
    setFileName("");
    setResumeText("");
    setBusy("upload");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post("/resume/upload", formData);
      if (!data.rawText?.trim()) {
        setError("No text found in this PDF. It may be a scanned image, so paste your resume text instead.");
        return;
      }
      setFileName(data.fileName);
      setResumeText(data.rawText);
    } catch (err) {
      setError(errorMessage(err, "Resume upload failed"));
    } finally {
      setBusy(null);
    }
  };

  const analyze = async (endpoint, type) => {
    setError(null);
    setResult(null);
    if (!resumeText.trim() || !jobDescription.trim()) {
      setError("Add your resume and the job description first.");
      return;
    }
    setBusy(type);
    try {
      const { data } = await api.post(endpoint, { resumeText, jobDescription });
      setResult({ type, data });
    } catch (err) {
      setError(errorMessage(err, "Match analysis failed"));
    } finally {
      setBusy(null);
    }
  };

  const noSkills =
    result?.type === "keyword" && result.data.jdSkillsFound.length === 0;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl flex flex-col gap-5">
        <h2 className="text-2xl">Match your resume</h2>

        <label className="cursor-pointer rounded-md border border-dashed border-line px-4 py-5 text-center text-sm text-text-muted transition-colors hover:border-signal focus-within:border-signal">
          {busy === "upload"
            ? "Reading your resume..."
            : fileName
              ? `${fileName} (click to change)`
              : "Upload your resume (PDF)"}
          <input
            type="file"
            accept=".pdf"
            onChange={handleFile}
            disabled={busy !== null}
            className="sr-only"
          />
        </label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Textarea
            label="Resume text"
            rows={10}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Filled in when you upload, or paste it here"
          />
          <Textarea
            label="Job description"
            rows={10}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description here"
          />
        </div>

        <div className="flex gap-3">
          <Button
            variant="secondary"
            disabled={busy !== null}
            onClick={() => analyze("/match/analyze", "keyword")}
            className="flex items-center gap-2"
          >
            {busy === "keyword" && <Loader size={16} />}
            Analyze (Keyword)
          </Button>
          <Button
            disabled={busy !== null}
            onClick={() => analyze("/match/ai-analyze", "ai")}
            className="flex items-center gap-2"
          >
            {busy === "ai" && <Loader size={16} />}
            Analyze (AI)
          </Button>
        </div>

        {error && <p className="text-sm text-gap">{error}</p>}

        {noSkills && (
          <p className="text-sm text-text-muted">
            Keyword match covers tech skills only, and none were found in this
            job description. Try Analyze (AI).
          </p>
        )}
        {result?.type === "keyword" && !noSkills && (
          <MatchResultsKeyword data={result.data} />
        )}
        {result?.type === "ai" && <MatchResultsAI data={result.data} />}
      </Card>
    </div>
  );
}

export default MatchAnalyze;