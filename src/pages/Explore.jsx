import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ItemCard from "../components/ItemCard";
import { fetchPublicItems } from "../lib/items";

export default function Explore() {
  const [searchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState(() => searchParams.get("category") || "");
  const [cityFilter, setCityFilter] = useState("");

  useEffect(() => {
    fetchPublicItems()
      .then((data) => setItems(data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (categoryFilter && item.category !== categoryFilter) return false;
      if (cityFilter && item.city.toLowerCase() !== cityFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.color || ""} ${item.area} ${item.city} ${item.categoryLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, search, typeFilter, categoryFilter, cityFilter]);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="font-label text-label-md text-primary uppercase tracking-wider">
            Directory
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface mt-1">
            Explore <span className="font-editorial italic font-normal text-primary">Lost &amp; Found</span> Items
          </h1>
        </div>
        <p className="font-label text-label-md text-on-surface-muted tabular-nums">
          Showing {filteredItems.length} active reports
        </p>
      </div>

      {/* Search & Filter Toolbar */}
      <section
        aria-label="Filter items"
        className="bg-surface-container border border-border rounded-md p-4 flex flex-col lg:flex-row lg:items-center gap-3"
      >
        <div className="flex-1 relative flex items-center">
          <span
            className="material-symbols-outlined text-[18px] text-on-surface-muted absolute left-3 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by item name, colour, or area..."
            aria-label="Search by item name, colour, or area"
            className="w-full h-10 rounded border border-border bg-surface pl-9 pr-3 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="h-10 inline-flex items-center rounded-full border border-border bg-surface-secondary p-0.5"
            role="group"
            aria-label="Lost or Found filter"
          >
            {[
              { key: "all", label: "All" },
              { key: "lost", label: "Lost" },
              { key: "found", label: "Found" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setTypeFilter(tab.key)}
                className={`h-8 px-3.5 rounded-full font-label text-label-md transition-colors duration-150 ${
                  typeFilter === tab.key
                    ? "bg-secondary text-on-secondary"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Category filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 rounded-full border border-border bg-surface px-4 font-label text-label-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          >
            <option value="">All Categories</option>
            <option value="electronics">Electronics</option>
            <option value="wallets">Wallets &amp; Accessories</option>
            <option value="documents">Documents &amp; IDs</option>
            <option value="bags">Bags &amp; Luggage</option>
            <option value="keys">Keys</option>
          </select>

          <select
            aria-label="City filter"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="h-10 rounded-full border border-border bg-surface px-4 font-label text-label-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          >
            <option value="">All Cities</option>
            <option value="rawalpindi">Rawalpindi</option>
            <option value="islamabad">Islamabad</option>
          </select>
        </div>
      </section>

      {/* 4-Column Item Card Grid */}
      {loading ? (
        <div className="bg-surface-container border border-border rounded-md p-10 text-center">
          <p className="font-label text-label-md text-on-surface-variant">Loading reports...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-surface-container border border-border rounded-md p-10 text-center">
          <p className="font-title text-title-md text-on-surface mb-1">No matching reports</p>
          <p className="font-body text-body-sm text-on-surface-variant">
            Try clearing a filter or searching with another keyword.
          </p>
        </div>
      ) : (
        <section
          aria-label="Reported items grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch"
        >
          {filteredItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </section>
      )}
    </main>
  );
}
