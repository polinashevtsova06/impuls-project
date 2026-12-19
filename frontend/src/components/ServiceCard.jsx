import { Link } from 'react-router'

function ServiceCard({ service, wide = false }) {
  const style = service.image ? { backgroundImage: `url(${service.image})` } : undefined
  return (
    <Link
      className={`service-card${wide ? ' service-card--wide' : ''}`}
      to={`/exercises?service=${service.slug}`}
      style={style}
    >
      <span className="service-card__label">{service.name}</span>
    </Link>
  )
}

export function ServiceSkeleton({ wide = false }) {
  return <div className={`service-card service-card--skeleton${wide ? ' service-card--wide' : ''}`} aria-hidden="true" />
}

export default ServiceCard
