type SearchFieldProps = {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

export default function SearchField({
  label,
  placeholder,
  value,
  onChange,
  className = "w-full",
}: SearchFieldProps) {
  return (
    <label className={`block ${className}`}>
      <span className="sr-only">{label}</span>
      <input
        className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm placeholder:text-slate-400"
        onChange={(event) => onChange(event.currentTarget.value)}
        placeholder={placeholder}
        type="search"
        value={value}
      />
    </label>
  );
}
