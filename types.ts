
export enum ThreadSize {
  M20 = 'M20',
  M25 = 'M25',
  M32 = 'M32',
  M40 = 'M40',
  M50 = 'M50',
}

export enum Material {
  Brass = 'Brass',
  NickelPlatedBrass = 'Nickel Plated Brass',
  StainlessSteel304 = 'Stainless Steel 304',
  StainlessSteel316L = 'Stainless Steel 316L',
  StainlessSteel316 = 'Stainless Steel 316',
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  isCode?: boolean;
}
