import { Link } from 'react-router'
import { fetchServices } from '../api.js'
import ConsultForm from '../components/ConsultForm.jsx'
import LoadError from '../components/LoadError.jsx'
import ServiceCard, { ServiceSkeleton } from '../components/ServiceCard.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useFetch } from '../hooks/useFetch.js'

function ServicesPage() {
  useDocumentTitle('Услуги')
  const { data: services, error, isLoading, reload } = useFetch(fetchServices, 'services')

  return (
    <div className="container">
      <Link className="back-link" to="/">
        Вернуться на главную страницу
      </Link>

      <section className="intro">
        <h1 className="highlight">Открой свой потенциал. Дай волю энергии!</h1>
        <p className="intro__text">
          В «Импульсе» мы даем тебе <span className="underline">мощный толчок</span> к совершенству. Современное
          оборудование, передовые программы и команда профессионалов: все для{' '}
          <span className="underline">твоих целей</span>. Выбирай направление, тренируйся с удовольствием и чувствуй,
          как меняешься с каждым шагом. <span className="underline">Твой Импульс уже здесь!</span>
        </p>
      </section>

      <section className="section">
        <h2 className="section-title">Наши услуги</h2>
        {error ? (
          <LoadError error={error} onRetry={reload} />
        ) : (
          <div className="services__list">
            {isLoading
              ? [1, 2, 3, 4].map((number) => <ServiceSkeleton key={number} wide />)
              : services.map((service) => <ServiceCard key={service.id} service={service} wide />)}
          </div>
        )}
        <div className="center">
          <Link className="btn btn--small" to="/exercises">
            Все упражнения
          </Link>
        </div>
      </section>

      {services && (
        <div className="section">
          <ConsultForm title="Не знаешь, с чего тебе начать?" services={services} />
        </div>
      )}
    </div>
  )
}

export default ServicesPage
