import { timeLeft, discountPct } from "@/lib/api";

export default function ListingCard({ listing: l, inCart, onAdd }) {
  const left = timeLeft(l.pickup_end);
  const soldOut = l.quantity <= 0 || left === "Closed";

  return (
    <article className="flex flex-col rounded-lg border border-violet-200 bg-white p-4">
      <div className="mb-1 flex items-start justify-between gap-2">
        <h3 className="font-semibold">{l.title}</h3>
        <span className="shrink-0 rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
          {discountPct(l.original_price, l.discounted_price)}% off
        </span>
      </div>
      <p className="text-sm text-violet-700">{l.restaurant_name} · {l.category}</p>
      {l.description && <p className="mt-2 text-sm text-slate-600">{l.description}</p>}

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-lg font-bold">Rs {l.discounted_price}</span>
        <span className="text-sm text-slate-400 line-through">Rs {l.original_price}</span>
      </div>
      <p className="text-xs text-slate-500">
        {l.quantity} left · {left} · {l.address}
      </p>

      <button
        onClick={() => onAdd(l)}
        disabled={soldOut}
        className="mt-3 rounded bg-[#241b3a] py-2 text-sm font-semibold text-white hover:bg-[#3b2f63] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {soldOut ? "Not available" : inCart ? `In cart (${inCart}) – add one more` : "Add to cart"}
      </button>
    </article>
  );
}
