import type { ClientPersonality } from '../types';

export const CLIENT_FIRST_NAMES = [
  'Jordan',
  'Alex',
  'Sam',
  'Morgan',
  'Casey',
  'Riley',
  'Quinn',
  'Drew',
  'Taylor',
  'Jamie',
  'Avery',
  'Cameron',
  'Reese',
  'Skyler',
  'Hayden',
  'Kenji',
  'Yuki',
  'Min-ji',
  'Wei',
  'Priya',
  'Amir',
  'Elena',
  'Marcus',
  'Sophie',
  'Dmitri',
  'Fatima',
  'Kai',
  'Lucia',
  'Oluwaseun',
  'Ingrid',
] as const;

export const CLIENT_LAST_NAMES = [
  'Chen',
  'Rivera',
  'Okonkwo',
  'Lindqvist',
  'Yamamoto',
  'Fitzgerald',
  'Abbas',
  'Kowalski',
  'Nakamura',
  'Oduya',
  'Johansson',
  'Fernandez',
  'Patel',
  'Morrison',
  'Dubois',
  'Schmidt',
  'Santos',
  'Volkov',
  'Kim',
  'Hansen',
] as const;

export const COMPANY_PREFIXES = [
  'Ironclad',
  'Nebula',
  'Thornwood',
  'Prismatic',
  'Obsidian Moon',
  'Starfall',
  'Crimson Gate',
  'Wanderlust',
  'Digital Frontier',
  'Mythic',
  'Arclight',
  'Stormbreak',
  'Silverline',
  'Wildcard',
  'Phantom',
  'Cascade',
  'Ember',
  'Frostbite',
  'Vertigo',
  'Singularity',
  'Parallax',
  'Echo Chamber',
] as const;

export const COMPANY_SUFFIXES = [
  'Studios',
  'Interactive',
  'Games',
  'Entertainment',
  'Productions',
  'Media',
  'Digital',
  'Creative',
  'Works',
  'Collective',
  'Labs',
  'Forge',
  'Workshop',
] as const;

export const CLIENT_PERSONALITIES: readonly ClientPersonality[] = [
  { id: 'helpful', name: 'The Collaborator', desc: 'Detailed, organized, loves to help' },
  { id: 'vague', name: 'The Visionary', desc: 'Abstract, poetic, hard to pin down' },
  { id: 'busy', name: 'The Busy Executive', desc: 'Short responses, wants results fast' },
  {
    id: 'indecisive',
    name: 'The Committee',
    desc: 'Contradictory, represents multiple stakeholders',
  },
  {
    id: 'reference',
    name: 'The Reference Hoarder',
    desc: 'Answers everything with "like X but..."',
  },
] as const;

/**
 * Generate a random client name
 */
export const generateClientName = (): string => {
  const firstIndex = Math.floor(Math.random() * CLIENT_FIRST_NAMES.length);
  const lastIndex = Math.floor(Math.random() * CLIENT_LAST_NAMES.length);
  return `${CLIENT_FIRST_NAMES[firstIndex]} ${CLIENT_LAST_NAMES[lastIndex]}`;
};

/**
 * Generate a random company name
 */
export const generateCompanyName = (): string => {
  const prefixIndex = Math.floor(Math.random() * COMPANY_PREFIXES.length);
  const suffixIndex = Math.floor(Math.random() * COMPANY_SUFFIXES.length);
  return `${COMPANY_PREFIXES[prefixIndex]} ${COMPANY_SUFFIXES[suffixIndex]}`;
};

/**
 * Get a random client personality
 */
export const getRandomPersonality = (): ClientPersonality => {
  const index = Math.floor(Math.random() * CLIENT_PERSONALITIES.length);
  return CLIENT_PERSONALITIES[index] as ClientPersonality;
};
