export default function Campo({ etiqueta, error, children }) {
  return (
    <label className="campo">
      <span>{etiqueta}</span>
      {children}
      {error && <small role="alert">{error}</small>}
    </label>
  )
}
