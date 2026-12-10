import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ItemCard from "../components/ItemCard";
import { fetchPublicItems } from "../lib/items";

export default function Home() {
  const [recentItems, setRecentItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublicItems()
      .then((items) => setRecentItems(items.slice(0, 4)))
      .catch(() => setRecentItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-12">
      {/* Editorial Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <span className="w-fit inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-secondary border border-border font-label text-label-md text-on-surface-variant">
            <span className="w-2 h-2 rounded-full bg-terracotta" />
            Serving Rawalpindi &amp; Islamabad
          </span>

          <h1 className="font-headline text-display-sm sm:text-editorial-lg text-on-surface leading-tight text-balance">
            <span className="block font-headline text-display-sm">Lost something?</span>
            <span className="font-editorial italic text-editorial-lg-mobile sm:text-editorial-lg text-primary font-normal">
              Let’s bring it back together.
            </span>
          </h1>

          <p className="font-body text-body-md text-on-surface-variant max-w-xl text-pretty">
            Report lost or found belongings in Rawalpindi and Islamabad, review potential matches, and verify ownership before handover.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/report?type=lost"
              className="w-fit h-10 inline-flex items-center justify-center gap-2 px-5 rounded-full bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-150"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                search
              </span>
              <span className="font-label text-label-lg">I Lost Something</span>
            </Link>
            <Link
              to="/report?type=found"
              className="w-fit h-10 inline-flex items-center justify-center gap-2 px-5 rounded-full bg-surface-secondary text-on-surface border border-border hover:border-border-strong transition-colors duration-150"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                volunteer_activism
              </span>
              <span className="font-label text-label-lg">I Found Something</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-surface-container border border-border rounded-lg p-3">
            <div className="aspect-[4/3] w-full rounded overflow-hidden bg-surface-secondary grid grid-cols-2 grid-rows-2 gap-1.5 p-1.5">
              <img
                src="/images/wallet.jpg"
                alt="Black leather wallet"
                className="w-full h-full object-cover rounded-sm"
              />
              <img
                src="/images/phone.jpg"
                alt="Samsung smartphone"
                className="w-full h-full object-cover rounded-sm"
              />
              <img
                src="/images/watch.jpg"
                alt="Classic wristwatch"
                className="w-full h-full object-cover rounded-sm"
              />
              <img
                src="/images/id-card.jpg"
                alt="University ID card"
                className="w-full h-full object-cover rounded-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How MilGaya Works */}
      <section id="how-it-works" className="border-y border-border py-10 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-label text-label-md text-primary uppercase tracking-wider">
              Process
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface mt-1">
              How MilGaya works
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface-container border border-border rounded-md p-5 flex flex-col gap-2">
            <span className="w-fit px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums">
              01 · Report
            </span>
            <h3 className="font-title text-title-md text-on-surface mt-1">
              Log a lost or found item
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant text-pretty">
              Add category, colour, approximate area in Rawalpindi or Islamabad, and an optional photo.
            </p>
          </div>
          <div className="bg-surface-container border border-border rounded-md p-5 flex flex-col gap-2">
            <span className="w-fit px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums">
              02 · Match
            </span>
            <h3 className="font-title text-title-md text-on-surface mt-1">
              Review potential matches
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant text-pretty">
              MilGaya compares active reports by item type, colour, area proximity, and date.
            </p>
          </div>
          <div className="bg-surface-container border border-border rounded-md p-5 flex flex-col gap-2">
            <span className="w-fit px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums">
              03 · Reconnect
            </span>
            <h3 className="font-title text-title-md text-on-surface mt-1">
              Verify privately &amp; return
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant text-pretty">
              Claimants answer a hidden identifying detail before the finder approves handover.
            </p>
          </div>
        </div>
      </section>

      {/* Recently Reported Items */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-label text-label-md text-primary uppercase tracking-wider">
              Live Feed
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface mt-1">
              Recently reported items
            </h2>
          </div>
          <Link
            to="/explore"
            className="w-fit inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-full bg-surface-secondary text-on-surface border border-border hover:border-border-strong transition-colors duration-150"
          >
            <span className="font-label text-label-lg">Explore all items</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>

        {loading ? (
          <div className="bg-surface-container border border-border rounded-md p-8 text-center">
            <p className="font-label text-label-md text-on-surface-variant">Loading recent reports...</p>
          </div>
        ) : recentItems.length === 0 ? (
          <div className="bg-surface-container border border-border rounded-md p-8 text-center">
            <p className="font-body text-body-sm text-on-surface-variant">
              No reports yet. Be the first to report a lost or found item.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {recentItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* Lost & Found Categories + Trust Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 bg-surface-container border border-border rounded-md p-6 flex flex-col justify-between gap-5">
          <div>
            <span className="font-label text-label-md text-primary uppercase tracking-wider">
              Browse
            </span>
            <h2 className="font-headline text-headline-md text-on-surface mt-1">
              Lost &amp; found categories
            </h2>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {[
              { label: "Electronics & Phones", slug: "electronics" },
              { label: "Wallets & Accessories", slug: "wallets" },
              { label: "Documents & IDs", slug: "documents" },
              { label: "Bags & Luggage", slug: "bags" },
              { label: "Keys & Keychains", slug: "keys" },
              { label: "Watches & Eyewear", slug: "watches" },
            ].map((cat) => (
              <Link
                key={cat.slug}
                to={`/explore?category=${cat.slug}`}
                className="px-4 py-2 rounded-full bg-surface-secondary border border-border font-label text-label-md text-on-surface hover:border-border-strong"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-surface-secondary border border-border rounded-md p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-primary-container uppercase tracking-wider">
              Verification
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">
              Private ownership verification
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant text-pretty">
              Private verification details stay hidden from public listings and are only visible to the claimant and finder during claim review.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/report"
              className="w-fit inline-flex items-center justify-center px-5 py-2 rounded-full bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-150"
            >
              <span className="font-label text-label-md">Report an Item</span>
            </Link>
            <Link
              to="/items/mg-2041/matches"
              className="font-label text-label-md text-on-primary-container hover:underline"
            >
              See how matching works
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
