/** Поле формы с подписью и ошибкой под ним. */
function Field({ label, name, error, as: Tag = 'input', children, ...props }) {
  const id = `field-${name}`
  return (
    <div className="form-row">
      <label htmlFor={id}>{label}</label>
      <Tag
        id={id}
        name={name}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      >
        {children}
      </Tag>
      {error && (
        <p className="form-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default Field
