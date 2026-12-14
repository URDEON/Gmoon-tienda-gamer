import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../hooks/useProductos', () => ({
  useProductos: () => [],
  useCatalogoEstado: () => ({ error: '' }),
}))

import Inicio from './Inicio'

afterEach(cleanup)

describe('Inicio', () => {
  it('muestra el video de presentación en la sección Nosotros', () => {
    const { container } = render(
      <MemoryRouter>
        <Inicio />
      </MemoryRouter>,
    )

    const video = screen.getByLabelText('Video de presentación de Gmoon')
    const source = container.querySelector('video source')

    expect(video.closest('#Nosotros')).toBeTruthy()
    expect(video.controls).toBe(true)
    expect(video.preload).toBe('metadata')
    expect(video.poster).toContain('/img/Imagen_Bienvenida.png')
    expect(source.getAttribute('src')).toBe('/video/Quien%20somos%20Gmoon.mp4')
    expect(source.getAttribute('type')).toBe('video/mp4')
  })
})
