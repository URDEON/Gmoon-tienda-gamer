import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CampoFormulario from './CampoFormulario'

afterEach(cleanup)

describe('CampoFormulario', () => {
  it('asocia la etiqueta, autocomplete y el mensaje de error al input', () => {
    const onChange = vi.fn()
    const onBlur = vi.fn()

    render(
      <CampoFormulario
        name="email"
        label="Correo electrónico"
        type="email"
        value=""
        onChange={onChange}
        onBlur={onBlur}
        placeholder="correo@ejemplo.cl"
        error="Ingresa un correo válido"
        autoComplete="email"
      />,
    )

    const input = screen.getByRole('textbox', { name: 'Correo electrónico' })
    expect(input.getAttribute('autocomplete')).toBe('email')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.getAttribute('aria-describedby')).toBe('email-error')

    fireEvent.change(input, { target: { value: 'admin@gmail.com' } })
    fireEvent.blur(input)

    expect(onChange).toHaveBeenCalledOnce()
    expect(onBlur).toHaveBeenCalledOnce()
    expect(screen.getByText('Ingresa un correo válido').getAttribute('id')).toBe('email-error')
  })
})
