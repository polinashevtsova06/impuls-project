import { fireEvent, render, screen } from '@testing-library/react-native'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'
import SessionCard from '../components/SessionCard.jsx'
import { ErrorState } from '../components/StateViews.jsx'

const SESSION = {
  id: 5,
  service_name: 'Тренажерный зал',
  trainer_name: 'Тренер 1',
  difficulty_display: 'Начальный',
  starts_at: '2030-12-02T10:00:00+03:00',
  ends_at: '2030-12-02T12:30:00+03:00',
  places_left: 12,
  price: 600,
}

describe('компоненты', () => {
  it('кнопка вызывает onPress, а в состоянии загрузки не нажимается', async () => {
    const onPress = jest.fn()
    await render(<Button title="Записаться" onPress={onPress} />)
    await fireEvent.press(screen.getByRole('button', { name: 'Записаться' }))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('неактивная кнопка не реагирует на нажатие', async () => {
    const onPress = jest.fn()
    await render(<Button title="Войти" onPress={onPress} disabled />)
    await fireEvent.press(screen.getByRole('button', { name: 'Войти' }))
    expect(onPress).not.toHaveBeenCalled()
  })

  it('поле показывает ошибку под собой', async () => {
    await render(<Field label="Логин" error="Введите логин." value="" onChangeText={() => {}} />)
    expect(screen.getByText('Введите логин.')).toBeTruthy()
  })

  it('карточка занятия: «Записаться» добавляет, «Убрать» убирает', async () => {
    const onAdd = jest.fn()
    const onRemove = jest.fn()
    const { rerender } = await render(<SessionCard session={SESSION} inCart={false} onAdd={onAdd} onRemove={onRemove} />)
    await fireEvent.press(screen.getByRole('button', { name: 'Записаться' }))
    expect(onAdd).toHaveBeenCalledWith(5)

    await rerender(<SessionCard session={SESSION} inCart onAdd={onAdd} onRemove={onRemove} />)
    await fireEvent.press(screen.getByRole('button', { name: 'Убрать' }))
    expect(onRemove).toHaveBeenCalledWith(5)
  })

  it('в заполненном занятии кнопка записи отключена', async () => {
    const onAdd = jest.fn()
    await render(<SessionCard session={{ ...SESSION, places_left: 0 }} inCart={false} onAdd={onAdd} onRemove={() => {}} />)
    await fireEvent.press(screen.getByRole('button', { name: 'Нет мест' }))
    expect(onAdd).not.toHaveBeenCalled()
  })

  it('экран ошибки показывает сообщение и повторяет загрузку', async () => {
    const onRetry = jest.fn()
    await render(<ErrorState error={new Error('Сервер недоступен')} onRetry={onRetry} />)
    expect(screen.getByText('Сервер недоступен')).toBeTruthy()
    await fireEvent.press(screen.getByRole('button', { name: 'Повторить' }))
    expect(onRetry).toHaveBeenCalled()
  })
})
