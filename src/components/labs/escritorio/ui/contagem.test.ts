import { describe, expect, test, vi } from 'vitest'
import { ALVO, faltaPara, fraseFalta, acompanhar } from './contagem.js'

describe('contagem até 18/12, 18h', () => {
  test('o alvo é 18/12/2026 às 18h de Brasília (21h UTC)', () => {
    expect(ALVO.toISOString()).toBe('2026-12-18T21:00:00.000Z')
  })

  test('dias, horas e minutos que faltam', () => {
    expect(faltaPara(new Date('2026-12-02T14:30:00-03:00'))).toEqual({ dias: 16, horas: 3, minutos: 30, acabou: false })
    expect(faltaPara(new Date('2026-12-18T17:59:00-03:00'))).toEqual({ dias: 0, horas: 0, minutos: 1, acabou: false })
  })

  test('segundos sobrando contam como mais um minuto', () => {
    expect(faltaPara(new Date('2026-12-18T17:59:30-03:00')).minutos).toBe(1)
    expect(faltaPara(new Date('2026-12-17T17:59:30-03:00'))).toEqual({ dias: 1, horas: 0, minutos: 1, acabou: false })
  })

  test('na hora e depois dela, acabou', () => {
    expect(faltaPara(ALVO).acabou).toBe(true)
    expect(faltaPara(new Date('2027-01-01T00:00:00Z'))).toEqual({ dias: 0, horas: 0, minutos: 0, acabou: true })
  })

  test('frase no singular e no plural', () => {
    expect(fraseFalta({ dias: 1, horas: 2, minutos: 1, acabou: false })).toBe('Faltam 1 dia, 2 horas e 1 minuto')
    expect(fraseFalta({ dias: 0, horas: 0, minutos: 0, acabou: true })).toMatch(/Chegou/)
  })

  test('acompanhar atualiza na virada do minuto e para', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-18T17:58:20-03:00'))
    const vistos: number[] = []
    const parar = acompanhar(f => vistos.push(f.minutos), { relogio: () => new Date() })
    expect(vistos).toEqual([2])
    vi.advanceTimersByTime(40_100)
    expect(vistos).toEqual([2, 1])
    parar()
    vi.advanceTimersByTime(120_000)
    expect(vistos).toEqual([2, 1])
    vi.useRealTimers()
  })
})
