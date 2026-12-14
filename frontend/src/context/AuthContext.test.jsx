import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  renovarSesionApi: vi.fn(),
  establecerTokenAcceso: vi.fn(),
  limpiarTokenAcceso: vi.fn(),
  mensajeErrorApi: vi.fn((_error, fallback) => fallback),
}))

vi.mock('../api/auth', () => ({
  cerrarSesionApi: vi.fn(),
  iniciarSesionApi: vi.fn(),
  registrarCuentaApi: vi.fn(),
  renovarSesionApi: mocks.renovarSesionApi,
}))

vi.mock('../api/http', () => ({
  establecerTokenAcceso: mocks.establecerTokenAcceso,
  limpiarTokenAcceso: mocks.limpiarTokenAcceso,
  mensajeErrorApi: mocks.mensajeErrorApi,
}))

vi.mock('../api/usuarios', () => ({
  actualizarUsuarioApi: vi.fn(),
}))

import { AuthProvider } from './AuthContext'
import { useAuth } from './useAuth'

afterEach(() => {
  cleanup()
  localStorage.clear()
})

beforeEach(() => {
  vi.clearAllMocks()
})

function EstadoSesion() {
  const { usuario, cargando, errorSesion, esCliente } = useAuth()

  return (
    <>
      <output data-testid="cargando">{String(cargando)}</output>
      <output data-testid="usuario">
        {usuario ? `${usuario.nombre}|${usuario.email}|${usuario.rol}` : 'sin usuario'}
      </output>
      <output data-testid="cliente">{String(esCliente)}</output>
      <output data-testid="error">{errorSesion}</output>
    </>
  )
}

function renderAuth() {
  return render(
    <AuthProvider>
      <EstadoSesion />
    </AuthProvider>,
  )
}

describe('AuthProvider', () => {
  it('restaura la sesion al renovar el token despues de recargar', async () => {
    localStorage.setItem('gmoon-react-sesion', JSON.stringify({
      nombre: 'Ana Gamer',
      email: 'ana@example.com',
      rol: 'cliente',
    }))
    mocks.renovarSesionApi.mockResolvedValue({
      token: 'access-token-renovado',
      usuarioId: 12,
      email: 'ana@example.com',
      rol: 'CLIENTE',
    })

    renderAuth()

    expect(await screen.findByText('Ana Gamer|ana@example.com|cliente')).toBeTruthy()
    expect(screen.getByTestId('cargando').textContent).toBe('false')
    expect(screen.getByTestId('cliente').textContent).toBe('true')
    expect(mocks.establecerTokenAcceso).toHaveBeenCalledWith('access-token-renovado')
    expect(JSON.parse(localStorage.getItem('gmoon-react-sesion')).id).toBe(12)
  })

  it('limpia la sesion local cuando el refresh token ya no es valido', async () => {
    localStorage.setItem('gmoon-react-sesion', JSON.stringify({
      nombre: 'Ana',
      email: 'ana@example.com',
      rol: 'cliente',
    }))
    mocks.renovarSesionApi.mockRejectedValue({ response: { status: 401 } })

    renderAuth()

    await waitFor(() => expect(screen.getByTestId('cargando').textContent).toBe('false'))
    expect(screen.getByTestId('usuario').textContent).toBe('sin usuario')
    expect(localStorage.getItem('gmoon-react-sesion')).toBeNull()
    expect(mocks.limpiarTokenAcceso).toHaveBeenCalledOnce()
    expect(screen.getByTestId('error').textContent).toBe('')
  })
})
