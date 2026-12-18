import { describe, expect, it } from 'vitest';
import { getLoadingMessage } from './loadingMessages';

describe('loading messages', () => {
  it('shows São Paulo copy in five-second windows and loops every fifty seconds', () => {
    expect(getLoadingMessage('saopaulo-sp7k2x', 0)).toEqual({
      title: 'Enquanto sua foto é criada,',
      description: 'conheça a tecnologia da camisa tricolor.',
    });
    expect(getLoadingMessage('saopaulo-sp7k2x', 4_999)?.title).toBe('Enquanto sua foto é criada,');
    expect(getLoadingMessage('saopaulo-sp7k2x', 5_000)).toEqual({
      title: 'Alta performance',
      description: '— Poliéster tecnológico, leve e resistente.',
    });
    expect(getLoadingMessage('saopaulo-sp7k2x', 10_000)).toEqual({
      title: 'NB DRY',
      description: '— Tecnologia que ajuda a manter o corpo seco.',
    });
    expect(getLoadingMessage('saopaulo-sp7k2x', 15_000)).toEqual({
      title: 'Respirabilidade',
      description: '— Mais ventilação e conforto',
    });
    expect(getLoadingMessage('saopaulo-sp7k2x', 20_000)).toEqual({
      title: 'Elasticidade',
      description: '— Liberdade de movimento na versão jogador.',
    });
    expect(getLoadingMessage('saopaulo-sp7k2x', 25_000)).toEqual({
      title: 'Design exclusivo',
      description: '— Conforto dentro e fora de campo.',
    });
    expect(getLoadingMessage('saopaulo-sp7k2x', 30_000)).toEqual({
      title: 'Tradição',
      description: '— As três cores que carregam nossa história.',
    });
    expect(getLoadingMessage('saopaulo-sp7k2x', 35_000)).toEqual({
      title: 'New Balance',
      description: '— Tecnologia e paixão pelo futebol.',
    });
    expect(getLoadingMessage('saopaulo-sp7k2x', 40_000)).toEqual({
      title: 'Vista a camisa.',
      description: 'Viva essa paixão.',
    });
    expect(getLoadingMessage('saopaulo-sp7k2x', 45_000)).toEqual({
      title: 'Sua foto tricolor está quase pronta!',
      description: '',
    });
    expect(getLoadingMessage('saopaulo-sp7k2x', 50_000)).toEqual(getLoadingMessage('saopaulo-sp7k2x', 0));
    expect(getLoadingMessage('saopaulo-sp7k2x', 100_000)).toEqual(getLoadingMessage('saopaulo-sp7k2x', 0));
  });

  it('leaves other tenants on their existing loading copy', () => {
    expect(getLoadingMessage('testteam', 0)).toBeNull();
    expect(getLoadingMessage('SAOPAULO-SP7K2X', 0)).toBeNull();
  });
});
