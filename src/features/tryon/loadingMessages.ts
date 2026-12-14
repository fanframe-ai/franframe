import { SAO_PAULO_TEAM_SLUG } from '@/features/teams/saoPaulo';

export interface LoadingMessage {
  title: string;
  description: string;
}

const MESSAGE_DURATION_MS = 5_000;

const saoPauloMessages: LoadingMessage[] = [
  { title: 'Enquanto sua foto é criada,', description: 'conheça a tecnologia da camisa tricolor.' },
  { title: 'Alta performance', description: '— Poliéster tecnológico, leve e resistente.' },
  { title: 'NB DRY', description: '— Tecnologia que ajuda a manter o corpo seco.' },
  { title: 'Respirabilidade', description: '— Mais ventilação e conforto' },
  { title: 'Elasticidade', description: '— Liberdade de movimento na versão jogador.' },
  { title: 'Design exclusivo', description: '— Conforto dentro e fora de campo.' },
  { title: 'Tradição', description: '— As três cores que carregam nossa história.' },
  { title: 'New Balance', description: '— Tecnologia e paixão pelo futebol.' },
  { title: 'Vista a camisa.', description: 'Viva essa paixão.' },
  { title: 'Sua foto tricolor está quase pronta!', description: '' },
];

export function getLoadingMessage(teamSlug: string | undefined, elapsedMs: number): LoadingMessage | null {
  if (teamSlug !== SAO_PAULO_TEAM_SLUG) return null;

  const elapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  const messageIndex = Math.floor(elapsed / MESSAGE_DURATION_MS) % saoPauloMessages.length;
  return saoPauloMessages[messageIndex];
}
