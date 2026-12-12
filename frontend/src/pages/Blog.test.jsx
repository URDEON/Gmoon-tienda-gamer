import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import Blog from './Blog'

afterEach(cleanup)

describe('Blog', () => {
  it('muestra semantica de articulo y un video embebido', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/blog/guias-consolas']}>
        <Routes>
          <Route path="/blog/:id" element={<Blog />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(container.querySelector('article')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Video recomendado' })).toBeTruthy()

    const video = screen.getByTitle('Video recomendado sobre tecnología y videojuegos')
    expect(video.tagName).toBe('IFRAME')
    expect(video.getAttribute('src')).toContain('youtube.com/embed/')
    expect(video.getAttribute('loading')).toBe('lazy')
  })
})
