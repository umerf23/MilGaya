import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { createItemReport, fetchItemById, updateItemReport } from "../lib/items";

export default function ReportItem() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const editId = searchParams.get("edit");
  const initialType = searchParams.get("type") === "found" ? "found" : "lost";

  const [reportType, setReportType] = useState(initialType);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("wallets");
  const [color, setColor] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("Rawalpindi");
  const [area, setArea] = useState("");
  const [approxDate, setApproxDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!editId) return;
    fetchItemById(editId)
      .then((item) => {
        setReportType(item.type);
        setTitle(item.title || "");
        setCategory(item.category || "wallets");
        setColor(item.color || "");
        setDescription(item.description || "");
        setCity(item.city || "Rawalpindi");
        setArea(item.area || "");
        if (item.approx_date) setApproxDate(item.approx_date);
      })
      .catch((err) => setError(err?.message || "Could not load report for editing."));
  }, [editId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (editId) {
        const updated = await updateItemReport(
          editId,
          {
            type: reportType,
            title,
            category,
            color,
            description,
            city,
            area,
            approxDate,
          },
          user.id,
          imageFile
        );
        navigate(`/items/${updated.id}`);
        return;
      }

      const created = await createItemReport(
        {
          type: reportType,
          title,
          category,
          color,
          description,
          city,
          area,
          approxDate,
        },
        user.id,
        imageFile
      );
      navigate(`/items/${created.id}/matches`);
    } catch (err) {
      setError(err?.message || "Could not submit report. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div>
        <span className="font-label text-label-md text-primary uppercase tracking-wider">
          {editId ? "Edit Listing" : "New Listing"}
        </span>
        <h1 className="font-headline text-headline-lg text-on-surface mt-1">
          {editId ? "Update" : "Report a"}{" "}
          <span className="font-editorial italic font-normal text-primary">Lost or Found</span> Item
        </h1>
        <p className="font-body text-body-sm text-on-surface-variant mt-1">
          Share clear item details so MilGaya can surface potential matches while keeping your contact info private.
        </p>
      </div>

      {error && (
        <div className="rounded bg-error-container text-on-error-container px-4 py-3 text-sm border border-error/20">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container border border-border rounded-md p-6 sm:p-8 flex flex-col gap-6"
      >
        {/* Lost / Found Selector */}
        <fieldset className="flex flex-col gap-2">
          <legend className="font-label text-label-md text-on-surface mb-1">
            Report Type
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup">
            <label className="cursor-pointer">
              <input
                type="radio"
                name="reportType"
                value="lost"
                checked={reportType === "lost"}
                onChange={() => setReportType("lost")}
                className="peer sr-only"
              />
              <div className="p-3.5 rounded border border-border bg-surface peer-checked:border-primary peer-checked:bg-primary-container flex items-center gap-3 transition-colors duration-150">
                <span className="material-symbols-outlined text-[20px] text-error" aria-hidden="true">
                  search
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-title-sm text-on-surface">
                    I Lost Something
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Check for matches with found reports
                  </span>
                </div>
              </div>
            </label>

            <label className="cursor-pointer">
              <input
                type="radio"
                name="reportType"
                value="found"
                checked={reportType === "found"}
                onChange={() => setReportType("found")}
                className="peer sr-only"
              />
              <div className="p-3.5 rounded border border-border bg-surface peer-checked:border-primary peer-checked:bg-primary-container flex items-center gap-3 transition-colors duration-150">
                <span className="material-symbols-outlined text-[20px] text-success" aria-hidden="true">
                  volunteer_activism
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-title-sm text-on-surface">
                    I Found Something
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Help return it to the verified owner
                  </span>
                </div>
              </div>
            </label>
          </div>
        </fieldset>

        {/* Form Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="font-label text-label-md text-on-surface">Item title</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Black Leather Wallet, Samsung Galaxy S23"
              className="w-full rounded border border-border bg-surface px-3 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded border border-border bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            >
              <option value="wallets">Wallets &amp; Accessories</option>
              <option value="electronics">Electronics</option>
              <option value="documents">Documents &amp; IDs</option>
              <option value="bags">Bags &amp; Luggage</option>
              <option value="keys">Keys</option>
              <option value="watches">Watches &amp; Eyewear</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Colour</span>
            <input
              type="text"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="e.g. Black, Warm Brown, Silver"
              className="w-full rounded border border-border bg-surface px-3 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="font-label text-label-md text-on-surface">Description</span>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe distinguishing marks or brand (avoid sharing full CNIC or card numbers)..."
              className="w-full rounded border border-border bg-surface px-3 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>
        </div>

        {/* Location & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">City</span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded border border-border bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            >
              <option value="Rawalpindi">Rawalpindi</option>
              <option value="Islamabad">Islamabad</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Area</span>
            <input
              type="text"
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="e.g. Saddar, G-10, Blue Area"
              className="w-full rounded border border-border bg-surface px-3 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Approximate date</span>
            <input
              type="date"
              required
              value={approxDate}
              onChange={(e) => setApproxDate(e.target.value)}
              className="w-full rounded border border-border bg-surface px-3 py-2 font-body text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>
        </div>

        {/* Optional Photograph Upload */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">
            Optional photograph upload
          </span>
          <label className="border border-dashed border-border-strong rounded bg-surface p-5 flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer hover:border-primary transition-colors duration-150">
            <span className="material-symbols-outlined text-[24px] text-on-surface-muted" aria-hidden="true">
              add_a_photo
            </span>
            <span className="font-title text-title-sm text-on-surface">
              {imageFile ? imageFile.name : "Upload an item photo"}
            </span>
            <span className="font-body text-body-sm text-on-surface-muted">
              JPG or PNG up to 5MB
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="sr-only"
            />
          </label>
        </div>

        {/* Compact Capsule Form Actions */}
        <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-4">
          <p className="font-body text-body-sm text-on-surface-muted">
            Matches are checked automatically upon submission.
          </p>
          <div className="flex items-center gap-3">
            <Link
              to="/explore"
              className="w-fit h-10 inline-flex items-center justify-center px-5 rounded-full bg-surface-secondary text-on-surface border border-border hover:border-border-strong transition-colors duration-150"
            >
              <span className="font-label text-label-lg">Cancel</span>
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="w-fit h-10 inline-flex items-center justify-center px-5 rounded-full bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 transition-colors duration-150"
            >
              <span className="font-label text-label-lg">
                {submitting ? "Saving..." : editId ? "Save Changes" : "Submit Report"}
              </span>
            </button>
          </div>
        </div>
      </form>
    </main>
  );
}
