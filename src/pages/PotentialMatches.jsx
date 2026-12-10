import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchPublicItems } from "../lib/items";
import { findPotentialMatches } from "../lib/matching";
import ItemImage from "../components/ItemImage";
import StatusBadge from "../components/StatusBadge";

export default function PotentialMatches() {
  const { id } = useParams();

  const [targetItem, setTargetItem] = useState(null);
  const [matches, setMatches] = useState([]);
  const [source, setSource] = useState("gemini");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetchPublicItems()
      .then(async (allItems) => {
        if (!active) return;
        const target = allItems.find((item) => item.id === id) || allItems[0];
        if (!target) {
          setLoading(false);
          return;
        }
        setTargetItem(target);

        const { matches: results, source: src } = await findPotentialMatches(target, allItems);
        if (!active) return;

        const hydrated = results
          .map((m) => {
            const candidate = allItems.find((item) => item.id === m.id);
            if (!candidate) return null;
            return {
              id: `${target.id}-${candidate.id}`,
              score: m.score,
              explanation: m.explanation,
              targetItem: target,
              candidate,
            };
          })
          .filter(Boolean);

        setMatches(hydrated);
        setSource(src);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-label text-label-md text-primary uppercase tracking-wider">
            Comparison · {source === "gemini" ? "Gemini AI" : "Rule-Based"}
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface mt-1">
            Potential <span className="font-editorial italic font-normal text-primary">Matches</span>
          </h1>
        </div>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant hover:text-on-surface"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span>Back to My Dashboard</span>
        </Link>
      </div>

      {/* Clear Disclaimer */}
      <div
        role="note"
        className="bg-warning-container border border-border rounded-md p-4 flex items-start gap-3"
      >
        <span
          className="material-symbols-outlined text-[20px] text-on-warning-container shrink-0 mt-0.5"
          aria-hidden="true"
        >
          info
        </span>
        <p className="font-body text-body-sm text-on-warning-container">
          <strong>Suggested matches are not confirmed.</strong> Please compare both reports carefully and submit a claim with private verification details before arranging a handover.
        </p>
      </div>

      {/* Matched Pair Cards */}
      {loading ? (
        <div className="bg-surface-container border border-border rounded-md p-8 text-center">
          <p className="font-label text-label-md text-on-surface-variant">
            Comparing reports for potential matches...
          </p>
        </div>
      ) : matches.length === 0 ? (
        <div className="bg-surface-container border border-border rounded-md p-8 text-center">
          <p className="font-title text-title-md text-on-surface mb-1">No potential matches yet</p>
          <p className="font-body text-body-sm text-on-surface-variant">
            Check back as new {targetItem.type === "lost" ? "found" : "lost"} reports are submitted.
          </p>
        </div>
      ) : (
        <section aria-label="Matched item pairs" className="flex flex-col gap-5">
          {matches.map((match) => {
            const isHigh = match.score >= 75;
            return (
              <article
                key={match.id}
                className="bg-surface-container border border-border rounded-md p-5 flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      role="status"
                      className={`shrink-0 inline-flex items-center px-3 py-0.5 rounded-full ${
                        isHigh
                          ? "bg-primary-container text-on-primary-container"
                          : "bg-warning-container text-on-warning-container"
                      }`}
                    >
                      <span className="font-label text-label-md tabular-nums">
                        {match.score}% Similarity
                      </span>
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {match.explanation}
                    </span>
                  </div>
                  <Link
                    to={`/items/${match.candidate.id}`}
                    className={`w-fit h-8 inline-flex items-center justify-center px-3.5 rounded-full transition-colors duration-150 ${
                      isHigh
                        ? "bg-primary text-on-primary hover:bg-primary-hover"
                        : "bg-surface-secondary text-on-surface border border-border hover:border-border-strong"
                    }`}
                  >
                    <span className="font-label text-label-md">View Report</span>
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded bg-surface border border-border flex items-start gap-3.5">
                    <div className="w-20 h-16 rounded overflow-hidden shrink-0">
                      <ItemImage
                        src={match.targetItem.imageUrl}
                        alt={match.targetItem.title}
                        category={match.targetItem.category}
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={match.targetItem.type} />
                        <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                          #{match.targetItem.code}
                        </span>
                      </div>
                      <h2 className="font-title text-title-sm text-on-surface">
                        {match.targetItem.title}
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-muted">
                        {match.targetItem.area} · {match.targetItem.date}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded bg-surface border border-border flex items-start gap-3.5">
                    <div className="w-20 h-16 rounded overflow-hidden shrink-0">
                      <ItemImage
                        src={match.candidate.imageUrl}
                        alt={match.candidate.title}
                        category={match.candidate.category}
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={match.candidate.type} />
                        <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                          #{match.candidate.code}
                        </span>
                      </div>
                      <h2 className="font-title text-title-sm text-on-surface">
                        {match.candidate.title}
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-muted">
                        {match.candidate.area} · {match.candidate.date}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
