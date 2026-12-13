import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { CartProvider } from './CartContext'
import { useCart } from './CartContextValue'

afterEach(() => {
  cleanup()
  localStorage.clear()
})

beforeEach(() => {
  localStorage.clear()
})

function CarritoPrueba() {
  const { carrito, agregarAlCarrito, cambiarCantidad, totalProductos, subtotal } = useCart()

  return (
    <>
      <output data-testid="carrito">{JSON.stringify(carrito)}</output>
      <output data-testid="resumen">{`${totalProductos}|${subtotal}`}</output>
      <button
        type="button"
        onClick={() => agregarAlCarrito({ id: 'mando-1', nombre: 'Mando', precio: 100 })}
      >
        Agregar mando
      </button>
      <button type="button" onClick={() => cambiarCantidad('mando-1', 1)}>
        Aumentar cantidad
      </button>
      <button type="button" onClick={() => cambiarCantidad('mando-1', -1)}>
        Disminuir cantidad
      </button>
    </>
  )
}

function renderCarrito() {
  return render(
    <CartProvider>
      <CarritoPrueba />
    </CartProvider>,
  )
}

describe('CartProvider', () => {
  it('combina unidades del mismo producto y persiste cantidades y subtotal', () => {
    renderCarrito()

    fireEvent.click(screen.getByRole('button', { name: 'Agregar mando' }))
    fireEvent.click(screen.getByRole('button', { name: 'Agregar mando' }))
    fireEvent.click(screen.getByRole('button', { name: 'Aumentar cantidad' }))

    expect(JSON.parse(screen.getByTestId('carrito').textContent)).toEqual([
      { id: 'mando-1', nombre: 'Mando', precio: 100, cantidad: 3 },
    ])
    expect(screen.getByTestId('resumen').textContent).toBe('3|300')
    expect(JSON.parse(localStorage.getItem('gmoon-react-carrito'))).toHaveLength(1)

    fireEvent.click(screen.getByRole('button', { name: 'Disminuir cantidad' }))
    fireEvent.click(screen.getByRole('button', { name: 'Disminuir cantidad' }))
    fireEvent.click(screen.getByRole('button', { name: 'Disminuir cantidad' }))

    expect(screen.getByTestId('carrito').textContent).toBe('[]')
    expect(screen.getByTestId('resumen').textContent).toBe('0|0')
  })

  it('recupera un carrito guardado al montar el proveedor', () => {
    localStorage.setItem('gmoon-react-carrito', JSON.stringify([
      { id: 'teclado-1', nombre: 'Teclado', precio: 50, cantidad: 2 },
    ]))

    renderCarrito()

    expect(screen.getByTestId('resumen').textContent).toBe('2|100')
  })
})
