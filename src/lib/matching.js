function clientRuleBasedMatch(targetItem, candidates) {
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

export async function findPotentialMatches(targetItem, allItems) {
  if (!targetItem || !Array.isArray(allItems)) {
    return { matches: [], source: "rule_based" };
  }

  const oppositeType = targetItem.type === "lost" ? "found" : "lost";
  const candidates = allItems.filter(
    (item) => item.type === oppositeType && item.id !== targetItem.id
  );

  if (candidates.length === 0) {
    return { matches: [], source: "rule_based" };
  }

  try {
    const res = await fetch("/api/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetItem, candidates }),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    if (Array.isArray(data?.matches)) {
      return { matches: data.matches, source: data.source || "gemini" };
    }
    throw new Error("Invalid response");
  } catch {
    return {
      matches: clientRuleBasedMatch(targetItem, candidates),
      source: "rule_based",
    };
  }
}
