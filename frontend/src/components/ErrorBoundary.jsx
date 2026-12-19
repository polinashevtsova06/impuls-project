import { Component } from 'react'

/** Граница ошибок: ошибка в странице показывает сообщение, а не белый экран. */
class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Ошибка в компоненте:', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container page-message" role="alert">
          <h1 className="section-title">Что-то пошло не так</h1>
          <p>Страница не смогла отобразиться. Попробуйте вернуться на главную.</p>
          <a className="btn" href="/">
            На главную
          </a>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
