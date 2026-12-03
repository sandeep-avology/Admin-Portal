import { formatNumber } from "../utils/format";

type MetricCardProps = {
  label: string;
  value: number | string;
  description?: string;
  descriptionTone?: "muted" | "positive" | "negative";
};

const descriptionToneClasses = {
  muted: "text-slate-500",
  positive: "text-green-700",
  negative: "text-red-600",
};

export default function MetricCard({
  label,
  value,
  description,
  descriptionTone = "muted",
}: MetricCardProps) {
  const displayValue = typeof value === "number" ? formatNumber(value) : value;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      <h3 className="text-sm font-medium text-slate-500">{label}</h3>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
        {displayValue}
      </p>
      {description && (
        <p className={`mt-2 text-xs ${descriptionToneClasses[descriptionTone]}`}>
          {description}
        </p>
      )}
    </article>
  );
}
