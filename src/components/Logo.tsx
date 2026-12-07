import { Link } from 'react-router'

export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <Link to="/" className={claro ? 'logo logo--claro' : 'logo'} aria-label="NOVA Tecnología, inicio">
      <span className="logo__barra" aria-hidden="true" />
      <span className="logo__nombre">NOVA</span>
      <span className="logo__sub" aria-hidden="true">
        Tecnología
      </span>
    </Link>
  )
}
