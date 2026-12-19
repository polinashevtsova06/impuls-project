import { Link } from 'react-router'
import { fetchServices } from '../api.js'
import ConsultForm from '../components/ConsultForm.jsx'
import LoadError from '../components/LoadError.jsx'
import ServiceCard, { ServiceSkeleton } from '../components/ServiceCard.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useFetch } from '../hooks/useFetch.js'

function HomePage() {
  useDocumentTitle('Энергия. Процесс. Результат')
  const { data: services, error, isLoading, reload } = useFetch(fetchServices, 'services')

  return (
    <>
      <section className="hero">
        <div>
          <h1 className="hero__title">Энергия. Процесс. Результат</h1>
          <p className="hero__text">
            Преобразите свое тело и дух с индивидуальными программами и поддержкой экспертов на каждом шагу.
          </p>
        </div>
        <Link className="btn btn--hero" to="/schedule">
          Начать тренироваться!
        </Link>
      </section>

      <section className="container section">
        <h2 className="section-title">Наши услуги</h2>
        {error ? (
          <LoadError error={error} onRetry={reload} />
        ) : (
          <div className="services__grid">
            {isLoading
              ? [1, 2, 3, 4].map((number) => <ServiceSkeleton key={number} />)
              : services.map((service) => <ServiceCard key={service.id} service={service} />)}
          </div>
        )}
        <div className="center">
          <Link className="btn btn--small" to="/services">
            Услуги
          </Link>
        </div>
      </section>

      {services && (
        <div className="container section">
          <ConsultForm title="Начни занятия спортом прямо сейчас!" services={services} />
        </div>
      )}
    </>
  )
}

export default HomePage
