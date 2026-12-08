// A label + an input + its error message, used by every form
export default function FormField({ label, name, error, ...props }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        className={
          "w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 " +
          (error
            ? "border-rose-400 focus:ring-rose-200"
            : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-200")
        }
        {...props}
      />
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}