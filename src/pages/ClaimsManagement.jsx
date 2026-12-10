import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { approveClaim, fetchClaims, rejectClaim } from "../lib/items";
import { sendEmailAlert } from "../lib/notify";
import ItemImage from "../components/ItemImage";
import StatusBadge from "../components/StatusBadge";

export default function ClaimsManagement() {
  const { user } = useAuth();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    fetchClaims()
      .then((data) => setClaims(data))
      .catch(() => setClaims([]))
      .finally(() => setLoading(false));
  }, []);

  const filteredClaims = useMemo(() => {
    if (filter === "all") return claims;
    return claims.filter((c) => c.status === filter);
  }, [claims, filter]);

  const handleDecision = async (claimId, decision) => {
    setActionError("");
    try {
      const updated =
        decision === "approved" ? await approveClaim(claimId) : await rejectClaim(claimId);
      setClaims((prev) =>
        prev.map((c) => (c.id === claimId ? { ...c, status: updated.status } : c))
      );
      if (user?.email) {
        sendEmailAlert({
          to: user.email,
          subject: `MilGaya: Claim ${updated.status}`,
          itemTitle: `Claim #CLM-${String(claimId).slice(0, 4).toUpperCase()}`,
          message: `You marked this claim as ${updated.status}.`,
          actionUrl: `${window.location.origin}/claims`,
        });
      }
    } catch (err) {
      setActionError(err?.message || "Could not update claim.");
    }
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-label text-label-md text-primary uppercase tracking-wider">
            Verification
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface mt-1">
            Claims <span className="font-editorial italic font-normal text-primary">Management</span>
          </h1>
        </div>

        <div
          className="inline-flex rounded-full border border-border bg-surface-secondary p-0.5 self-start sm:self-auto"
          role="group"
          aria-label="Filter claims by status"
        >
          {[
            { key: "all", label: `All (${claims.length})` },
            { key: "pending", label: `Pending (${claims.filter((c) => c.status === "pending").length})` },
            { key: "approved", label: `Approved (${claims.filter((c) => c.status === "approved").length})` },
            { key: "rejected", label: `Rejected (${claims.filter((c) => c.status === "rejected").length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors duration-150 ${
                filter === tab.key
                  ? "bg-secondary text-on-secondary"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {actionError && (
        <div className="rounded bg-error-container text-on-error-container px-4 py-3 text-sm border border-error/20">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="bg-surface-container border border-border rounded-md p-8 text-center">
          <p className="font-label text-label-md text-on-surface-variant">Loading claims...</p>
        </div>
      ) : filteredClaims.length === 0 ? (
        <div className="bg-surface-container border border-border rounded-md p-8 text-center">
          <p className="font-body text-body-sm text-on-surface-variant">No claims to display.</p>
        </div>
      ) : (
        <section aria-label="Incoming claims" className="flex flex-col gap-4">
          {filteredClaims.map((claim) => {
            const isFinder = claim.items?.user_id === user?.id;
            const itemTitle = claim.items
              ? `${claim.items.title} — ${claim.items.area}, ${claim.items.city}`
              : "Found Item";
            const dateStr = new Date(claim.created_at).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            });

            return (
              <article
                key={claim.id}
                className="bg-surface-container border border-border rounded-md p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="flex flex-col sm:flex-row items-start gap-4 flex-1">
                  <div className="w-full sm:w-28 aspect-[4/3] rounded overflow-hidden shrink-0">
                    <ItemImage
                      src={claim.items?.image_url || ""}
                      alt={itemTitle}
                      category={claim.items?.category || ""}
                    />
                  </div>
                  <div className="flex flex-col gap-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                        #CLM-{String(claim.id).slice(0, 4).toUpperCase()}
                      </span>
                      <StatusBadge status={claim.status} />
                      <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
                        {dateStr}
                      </span>
                    </div>

                    <h2 className="font-title text-title-md text-on-surface">{itemTitle}</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="p-3 rounded bg-surface border border-border">
                        <span className="font-label text-label-md text-on-surface-muted block mb-0.5">
                          Claimant’s message
                        </span>
                        <span className="font-body text-body-sm text-on-surface">
                          {claim.message}
                        </span>
                      </div>
                      <div className="p-3 rounded bg-surface border border-border">
                        <span className="font-label text-label-md text-on-surface-muted block mb-0.5">
                          Private verification info
                        </span>
                        <span className="font-body text-body-sm text-on-surface">
                          {claim.verification_details}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {claim.status === "pending" && isFinder ? (
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDecision(claim.id, "rejected")}
                      className="w-fit h-9 inline-flex items-center justify-center gap-1.5 px-4 rounded-full bg-error-container text-on-error-container border border-border hover:bg-error hover:text-on-error transition-colors duration-150"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        cancel
                      </span>
                      <span className="font-label text-label-md">Reject</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision(claim.id, "approved")}
                      className="w-fit h-9 inline-flex items-center justify-center gap-1.5 px-5 rounded-full bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-150"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        check_circle
                      </span>
                      <span className="font-label text-label-md">Approve</span>
                    </button>
                  </div>
                ) : (
                  <Link
                    to={`/items/${claim.item_id}`}
                    className="w-fit h-9 inline-flex items-center justify-center px-4 rounded-full bg-surface-secondary text-on-surface border border-border hover:border-border-strong transition-colors duration-150 shrink-0"
                  >
                    <span className="font-label text-label-md">View Item</span>
                  </Link>
                )}
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
