// Vercel Serverless Function: POST /api/match
// Multimodal comparison of a target lost/found item against opposite-type candidates
// using Google Gemini API (text + images), with a deterministic rule-based fallback.

function ruleBasedMatch(targetItem, candidates) {
  const targetWords = `${targetItem.title} ${targetItem.description} ${targetItem.area}`
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 2);

  return candidates
    .map((cand) => {
      let score = 20;
      const reasons = [];

      if (cand.category && cand.category === targetItem.category) {
        score += 30;
        reasons.push(`same category (${cand.categoryLabel || cand.category})`);
      }
      if (cand.city && targetItem.city && cand.city.toLowerCase() === targetItem.city.toLowerCase()) {
        score += 20;
        reasons.push(`same city (${cand.city})`);
      }
      if (cand.color && targetItem.color && cand.color.toLowerCase() === targetItem.color.toLowerCase()) {
        score += 15;
        reasons.push(`matching colour (${cand.color})`);
      }

      const candText = `${cand.title} ${cand.description} ${cand.area}`.toLowerCase();
      const overlap = targetWords.filter((w) => candText.includes(w));
      if (overlap.length > 0) {
        score += Math.min(15, overlap.length * 5);
        reasons.push(`shared keywords (${overlap.slice(0, 3).join(", ")})`);
      }

      return {
        id: cand.id,
        score: Math.min(99, score),
        explanation:
          reasons.length > 0
            ? `Matched on ${reasons.join(", ")}.`
            : "Same opposite report type in active listings.",
      };
    })
    .filter((m) => m.score >= 40)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

async function fetchImagePart(url) {
  if (!url || !/^https?:\/\//i.test(url)) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;

    const mimeType = res.headers.get("content-type")?.split(";")[0] || "image/jpeg";
    if (!mimeType.startsWith("image/")) return null;

    const buffer = await res.arrayBuffer();
    if (buffer.byteLength > 4 * 1024 * 1024) return null;

    return {
      inlineData: {
        mimeType,
        data: Buffer.from(buffer).toString("base64"),
      },
    };
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { targetItem, candidates } = req.body || {};
  if (!targetItem || !Array.isArray(candidates) || candidates.length === 0) {
    return res.status(200).json({ matches: [], source: "rule_based" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(200).json({
      matches: ruleBasedMatch(targetItem, candidates),
      source: "rule_based",
    });
  }

  try {
    const topCandidates = candidates.slice(0, 8);

    const [targetImagePart, ...candImageParts] = await Promise.all([
      fetchImagePart(targetItem.imageUrl),
      ...topCandidates.slice(0, 5).map((c) => fetchImagePart(c.imageUrl)),
    ]);

    const parts = [
      {
        text: `You are a high-precision lost-and-found matching assistant for MilGaya (Rawalpindi & Islamabad).
Compare the TARGET item against the CANDIDATES (opposite report type) using BOTH their text metadata AND any attached photographs.
When photos are provided, carefully inspect visual attributes (exact object type, colour, material, brand/logo, shape, scratches/wear, and accessories) to maximize matching accuracy.
Return ONLY valid JSON in this exact shape:
{"matches":[{"id":"<candidate_id>","score":<0-100 integer>,"explanation":"<1 concise sentence citing specific visual and metadata reasons>"}]}
Include only plausible matches (score >= 40), sorted highest first, max 5. Never claim confirmed ownership.

TARGET:
${JSON.stringify({
  id: targetItem.id,
  type: targetItem.type,
  title: targetItem.title,
  category: targetItem.category,
  color: targetItem.color,
  city: targetItem.city,
  area: targetItem.area,
  date: targetItem.date,
  description: targetItem.description,
})}

CANDIDATES:
${JSON.stringify(
  topCandidates.map((c) => ({
    id: c.id,
    type: c.type,
    title: c.title,
    category: c.category,
    color: c.color,
    city: c.city,
    area: c.area,
    date: c.date,
    description: c.description,
  }))
)}`,
      },
    ];

    if (targetImagePart) {
      parts.push({ text: `TARGET_IMAGE (id: ${targetItem.id}):` });
      parts.push(targetImagePart);
    }

    candImageParts.forEach((imgPart, idx) => {
      if (imgPart) {
        parts.push({ text: `CANDIDATE_IMAGE (id: ${topCandidates[idx].id}):` });
        parts.push(imgPart);
      }
    });

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API HTTP ${response.status}`);
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(rawText);

    if (!Array.isArray(parsed?.matches)) {
      throw new Error("Invalid Gemini JSON shape");
    }

    return res.status(200).json({
      matches: parsed.matches.slice(0, 5),
      source: "gemini",
    });
  } catch {
    return res.status(200).json({
      matches: ruleBasedMatch(targetItem, candidates),
      source: "rule_based",
    });
  }
}
