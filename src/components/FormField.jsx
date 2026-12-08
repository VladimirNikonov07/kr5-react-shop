export function FormField({ name, label, error, fullWidth = false, children }) {
  return (
    <div className={fullWidth ? 'control control--wide' : 'control'}>
      <label htmlFor={`order-${name}`}>{label}</label>
      {children}
      {error && <p className="field-error" id={`order-${name}-error`}>{error}</p>}
    </div>
  );
}
