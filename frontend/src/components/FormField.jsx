import { ui } from "../lib/ui";

// A label + an input + its error message
export default function FormField({ label, name, error, ...props }) {
  return (
    <div>
      <label htmlFor={name} className={ui.label}>{label}</label>
      <input id={name} name={name} className={`${ui.input} ${error ? ui.inputError : ""}`} {...props} />
      {error && <p className={ui.error}>{error}</p>}
    </div>
  );
}
