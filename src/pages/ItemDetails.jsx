import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { fetchItemById, markItemReturned, submitClaim } from "../lib/items";
import { sendEmailAlert } from "../lib/notify";
import ItemImage from "../components/ItemImage";
import StatusBadge from "../components/StatusBadge";

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [claimOpen, setClaimOpen] = useState(false);
  const [claimMessage, setClaimMessage] = useState("");
  const [verificationDetails, setVerificationDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [claimError, setClaimError] = useState("");

  useEffect(() => {
    setLoading(true);
    fetchItemById(id)
      .then((data) => setItem(data))
      .catch((err) => setError(err?.message || "Report not found."))
      .finally(() => setLoading(false));
  }, [id]);

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    setClaimError("");
    setSubmitting(true);
    try {
      await submitClaim({
        itemId: item.id,
        claimantId: user.id,
        message: claimMessage,
        verificationDetails,
      });
      sendEmailAlert({
        to: user.email,
        subject: `MilGaya: Claim submitted for ${item.title}`,
        itemTitle: item.title,
        message: "Your ownership claim has been submitted and is awaiting the finder's review.",
        actionUrl: `${window.location.origin}/claims`,
      });
      setClaimOpen(false);
      navigate("/claims");
    } catch (err) {
      setClaimError(err?.message || "Could not submit claim.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkReturned = async () => {
    try {
      const updated = await markItemReturned(item.id);
      setItem(updated);
    } catch (err) {
      setError(err?.message || "Could not mark item as returned.");
    }
  };

  if (loading) {
    return (
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 text-center">
        <p className="font-label text-label-md text-on-surface-variant">Loading report...</p>
      </main>
    );
  }

  if (error || !item) {
    return (
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 text-center">
        <p className="font-body text-body-md text-on-error-container mb-4">{error || "Report not found."}</p>
        <Link to="/explore" className="font-label text-label-md text-primary hover:underline">
          Back to Explore Items
        </Link>
      </main>
    );
  }

  const isLost = item.type === "lost";
  const canClaim = !isLost && item.status === "open" && !item.is_owner;

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant hover:text-on-surface"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span>Back to Explore Items</span>
        </Link>
        <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
          REPORT #{item.code}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Large Item Photograph */}
        <div className="lg:col-span-6 bg-surface-container border border-border rounded-md p-3">
          <div className="aspect-[4/3] w-full rounded bg-surface-secondary overflow-hidden">
            <ItemImage src={item.imageUrl} alt={item.title} category={item.category} />
          </div>
        </div>

        {/* Item Details & Actions */}
        <div className="lg:col-span-6 bg-surface-container border border-border rounded-md p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={item.type} />
            <StatusBadge status={item.status} />
          </div>

          <h1 className="font-headline text-headline-lg text-on-surface">{item.title}</h1>

          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            {item.description}
          </p>

          <dl className="grid grid-cols-2 gap-4 p-4 rounded bg-surface border border-border">
            <div className="flex flex-col gap-0.5">
              <dt className="font-label text-label-md text-on-surface-muted">Category</dt>
              <dd className="font-title text-title-sm text-on-surface">{item.categoryLabel}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="font-label text-label-md text-on-surface-muted">Colour</dt>
              <dd className="font-title text-title-sm text-on-surface">{item.color || "—"}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="font-label text-label-md text-on-surface-muted">City &amp; area</dt>
              <dd className="font-title text-title-sm text-on-surface">
                {item.area}, {item.city}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="font-label text-label-md text-on-surface-muted">Approximate date</dt>
              <dd className="font-title text-title-sm text-on-surface tabular-nums">{item.date}</dd>
            </div>
          </dl>

          {/* Capsule Pill Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {canClaim && (
              <button
                type="button"
                onClick={() => (user ? setClaimOpen(true) : navigate("/login"))}
                className="w-fit h-10 inline-flex items-center justify-center gap-2 px-5 rounded-full bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-150"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  verified
                </span>
                <span className="font-label text-label-lg">Claim This Item</span>
              </button>
            )}
            {item.is_owner && item.status === "matched" && (
              <button
                type="button"
                onClick={handleMarkReturned}
                className="w-fit h-10 inline-flex items-center justify-center gap-2 px-5 rounded-full bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-150"
              >
                <span className="font-label text-label-lg">Mark as Returned</span>
              </button>
            )}
            <Link
              to={`/items/${item.id}/matches`}
              className="w-fit h-10 inline-flex items-center justify-center px-5 rounded-full bg-surface-secondary text-on-surface border border-border hover:border-border-strong transition-colors duration-150"
            >
              <span className="font-label text-label-lg">Compare Matches</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Claim Modal */}
      {claimOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="claim-title"
          className="fixed inset-0 z-50 bg-secondary/40 flex items-center justify-center p-4"
        >
          <div className="rounded-md border border-border bg-surface-container p-6 max-w-md w-full">
            <header className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 id="claim-title" className="font-title text-title-lg text-on-surface">
                  Submit Ownership Claim
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">
                  Share a private detail only the owner knows.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setClaimOpen(false)}
                aria-label="Close dialog"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-muted hover:bg-surface-secondary"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            {claimError && (
              <div className="mb-3 rounded bg-error-container text-on-error-container px-3 py-2 text-xs">
                {claimError}
              </div>
            )}

            <form onSubmit={handleClaimSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Message to finder</span>
                <textarea
                  rows={2}
                  required
                  value={claimMessage}
                  onChange={(e) => setClaimMessage(e.target.value)}
                  placeholder="Where and when you lost it..."
                  className="w-full rounded border border-border bg-surface px-3 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">
                  Private verification details
                </span>
                <textarea
                  rows={3}
                  required
                  value={verificationDetails}
                  onChange={(e) => setVerificationDetails(e.target.value)}
                  placeholder="Describe a hidden marking, wallpaper, or serial digits..."
                  className="w-full rounded border border-border bg-surface px-3 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setClaimOpen(false)}
                  className="w-fit h-9 px-4 rounded-full border border-border bg-surface-secondary text-on-surface"
                >
                  <span className="font-label text-label-md">Cancel</span>
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-fit h-9 px-5 rounded-full bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60"
                >
                  <span className="font-label text-label-md">
                    {submitting ? "Submitting..." : "Submit Claim"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
