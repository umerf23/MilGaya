import { Link } from "react-router-dom";
import ItemImage from "./ItemImage";
import StatusBadge from "./StatusBadge";

export default function ItemCard({ item }) {
  return (
    <article className="h-full bg-surface-container border border-border rounded-md overflow-hidden flex flex-col justify-between hover:border-border-strong transition-colors duration-150">
      <div className="p-3 pb-0">
        <div className="aspect-[4/3] w-full rounded bg-surface-secondary overflow-hidden border border-border/50">
          <ItemImage src={item.imageUrl} alt={item.title} category={item.category} />
        </div>
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-title text-title-md text-on-surface leading-snug">
            {item.title}
          </h3>
          <StatusBadge status={item.type} />
        </div>
        <p className="font-body text-body-sm text-on-surface-muted">
          {item.categoryLabel} · {item.area}
        </p>
        <p className="font-label text-label-md text-on-surface-variant tabular-nums mt-auto pt-1">
          {item.date}
        </p>
      </div>
      <footer className="px-4 pb-4 pt-1">
        <Link
          to={`/items/${item.id}`}
          className="w-fit h-8 inline-flex items-center justify-center px-3.5 rounded-full bg-surface-secondary text-on-surface border border-border hover:border-border-strong transition-colors duration-150"
        >
          <span className="font-label text-label-md">View Details</span>
        </Link>
      </footer>
    </article>
  );
}
