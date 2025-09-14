import React, { useState } from "react";
import "./App.css";
import { Button } from "./components/ui/button";
import { Card, CardContent } from "./components/ui/card";
import { model } from "./gemini"; // 👈 Gemini import

export default function App() {
  const [file, setFile] = useState(null);
  const [summary, setSummary] = useState("");
  const [clauses, setClauses] = useState([]);
  const [qa, setQa] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false); // 👈 for Gemini spinner

  const handleFileChange = (e) => setFile(e.target.files[0]);

  // Upload + analyze document (backend API)
  const handleUpload = async () => {
    if (!file) return alert("Upload a document first!");
    const formData = new FormData();
    formData.append("document", file);

    const res = await fetch("http://localhost:5000/analyze", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setClauses(data.clauses || []);
  };

  // ✅ Generate summary using Gemini API instead of backend
  const handleGenerateSummary = async () => {
    if (!file) return alert("Upload a document first!");
    try {
      setLoading(true);

      // Read uploaded file text
      const text = await file.text();

      const prompt = `Summarize this legal document in plain English:\n\n${text}`;
      const result = await model.generateContent(prompt);
      const response = await result.response;

      setSummary(response.text() || "No summary found.");
    } catch (error) {
      console.error("Gemini API Error:", error);
      setSummary("❌ Failed to generate summary. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Use Gemini for Q&A
const handleAsk = async () => {
  if (!question) return alert("Type a question first!");
  if (!file) return alert("Upload a document first!");

  try {
    // Read file text for context
    const text = await file.text();

    const prompt = `
    You are a legal assistant. Based on the following document, answer the user's question clearly and simply.
    
    Document:
    ${text}
    
    Question: ${question}
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;

    setQa([...qa, { q: question, a: response.text() }]);
    setQuestion("");
  } catch (error) {
    console.error("Gemini Q&A Error:", error);
    setQa([...qa, { q: question, a: "❌ Failed to get answer from Gemini." }]);
  }
};


  return (
    <div className="mx-auto min-h-screen bg-blue-100 w-4/5">
      {/* header section */}
      <div className="sticky top-0 bg-white shadow z-50 pt-2 pb-1">
        <h1 className="text-3xl font-bold text-center">
          Legal Document Simplifier
        </h1>
      </div>

      <Card className="p-4 m-2 max-w-2xl mx-auto shadow-lg">
        <CardContent>
          {/* File Upload + Analyze Section (in one line) */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 p-3 bg-white shadow-md rounded">
              <input type="file" onChange={handleFileChange} className="w-full" />
            </div>
            <Button onClick={handleUpload} className="h-full px-6">
              Analyze
            </Button>
          </div>

          {/* Generate Summary Button */}
          <Button
            onClick={handleGenerateSummary}
            className="mb-4 w-full bg-green-600 hover:bg-green-700"
            disabled={loading}
          >
            {loading ? "Generating..." : "Generate Summary"}
          </Button>

          {/* Summary Section */}
          {summary && (
            <div className="mb-6 p-4 border rounded bg-white">
              <h2 className="text-xl font-semibold">📄 Summary</h2>
              <p className="text-gray-700">{summary}</p>
            </div>
          )}

          {/* Clauses Section */}
          {clauses.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold">📌 Clauses Explained</h2>
              <ul className="list-disc ml-5 text-gray-700">
                {clauses.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          {/* QnA Section */}
          <div>
            <h2 className="text-xl font-semibold">🤔 Ask Questions</h2>
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about a clause..."
                className="flex-1 border p-2 rounded"
              />
              <Button onClick={handleAsk}>Ask</Button>
            </div>

            <div className="mt-4 space-y-2">
              {qa.map((item, i) => (
                <div key={i} className="p-2 bg-gray-100 rounded">
                  <p className="font-semibold">Q: {item.q}</p>
                  <p>A: {item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
