export default function Aviso({ aviso }) {
  if (!aviso) return null
  return <p className={`aviso ${aviso.tipo}`} role="status">{aviso.texto}</p>
}
