import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { deleteItemReport, fetchClaims, fetchPublicItems } from "../lib/items";
import StatusBadge from "../components/StatusBadge";

export default function MyDashboard() {
  const { user } = useAuth();
  const displayName = user?.email ? user.email.split("@")[0] : "Account";
  const initials = displayName.slice(0, 2).toUpperCase();

  const [myItems, setMyItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleDelete = async (itemId) => {
    if (!window.confirm("Delete this report? This cannot be undone.")) return;
    try {
      await deleteItemReport(itemId);
      setMyItems((prev) => prev.filter((item) => item.id !== itemId));
    } catch {
      // handled silently if RLS blocks
    }
  };

  useEffect(() => {
    Promise.all([fetchPublicItems(), fetchClaims()])
      .then(([itemsData, claimsData]) => {
        setMyItems(itemsData.filter((i) => i.is_owner));
        setClaims(claimsData);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const lostCount = myItems.filter((i) => i.type === "lost").length;
  const foundCount = myItems.filter((i) => i.type === "found").length;
  const matchedCount = myItems.filter((i) => i.status === "matched").length;
  const pendingClaimsCount = claims.filter((c) => c.status === "pending").length;
  const returnedCount = myItems.filter((i) => i.status === "returned").length;

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      {/* Welcome & Profile Summary */}
      <section className="bg-surface-container border border-border rounded-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label text-title-md shrink-0">
            {initials}
          </div>
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface">
              Welcome back,{" "}
              <span className="font-editorial italic font-normal text-primary">
                {displayName}
              </span>
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              {user?.email || "Rawalpindi & Islamabad"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/report"
            className="w-fit h-10 inline-flex items-center justify-center px-4 rounded-full bg-surface-secondary text-on-surface border border-border hover:border-border-strong transition-colors duration-150"
          >
            <span className="font-label text-label-md">Report an Item</span>
          </Link>
          <Link
            to="/claims"
            className="w-fit h-10 inline-flex items-center justify-center px-4 rounded-full bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-150"
          >
            <span className="font-label text-label-md">Manage Claims</span>
          </Link>
        </div>
      </section>

      {/* Clean Summary Row */}
      <section aria-label="Personal activity summary" className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-surface-container border border-border rounded-md p-4">
          <span className="font-label text-label-md text-on-surface-muted">Lost Items</span>
          <p className="font-headline text-headline-lg text-on-surface mt-1 tabular-nums">{lostCount}</p>
        </div>
        <div className="bg-surface-container border border-border rounded-md p-4">
          <span className="font-label text-label-md text-on-surface-muted">Found Items</span>
          <p className="font-headline text-headline-lg text-on-surface mt-1 tabular-nums">{foundCount}</p>
        </div>
        <div className="bg-surface-container border border-border rounded-md p-4">
          <span className="font-label text-label-md text-on-surface-muted">Matched</span>
          <p className="font-headline text-headline-lg text-primary mt-1 tabular-nums">{matchedCount}</p>
        </div>
        <div className="bg-surface-container border border-border rounded-md p-4">
          <span className="font-label text-label-md text-on-surface-muted">Pending Claims</span>
          <p className="font-headline text-headline-lg text-on-surface mt-1 tabular-nums">{pendingClaimsCount}</p>
        </div>
        <div className="bg-surface-container border border-border rounded-md p-4 col-span-2 lg:col-span-1">
          <span className="font-label text-label-md text-on-surface-muted">Returned Items</span>
          <p className="font-headline text-headline-lg text-on-success-container mt-1 tabular-nums">{returnedCount}</p>
        </div>
      </section>

      {/* My Reported Items */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-headline text-headline-md text-on-surface">My reported items</h2>
          <Link to="/report" className="font-label text-label-md text-primary hover:underline">
            + Add report
          </Link>
        </div>

        {loading ? (
          <div className="bg-surface-container border border-border rounded-md p-8 text-center">
            <p className="font-label text-label-md text-on-surface-variant">Loading your reports...</p>
          </div>
        ) : myItems.length === 0 ? (
          <div className="bg-surface-container border border-border rounded-md p-8 text-center">
            <p className="font-body text-body-sm text-on-surface-variant">
              You haven&apos;t reported any items yet.
            </p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto bg-surface-container border border-border rounded-md">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-secondary border-b border-border">
                <tr>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                    ID
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                    Item
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                    Type
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                    Location
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {myItems.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3.5 font-mono text-mono-sm text-on-surface-muted tabular-nums">
                      {item.code}
                    </td>
                    <td className="px-4 py-3.5 font-title text-title-sm text-on-surface">
                      {item.title}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={item.type} />
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-sm text-on-surface-variant">
                      {item.area}, {item.city}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-3">
                        <Link to={`/items/${item.id}`} className="font-label text-label-md text-primary hover:underline">
                          View
                        </Link>
                        <Link to={`/report?edit=${item.id}`} className="font-label text-label-md text-on-surface-variant hover:underline">
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="font-label text-label-md text-error hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
