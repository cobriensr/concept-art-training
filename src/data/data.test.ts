import { describe, expect, it } from 'vitest';
import {
  CLIENT_PERSONALITIES,
  generateClientName,
  generateCompanyName,
  getRandomPersonality,
} from './clients';
import {
  BREAKDOWN_CATEGORIES,
  CONDITIONAL_OPTIONS,
  DESIGN_TYPES,
  DIFFICULTIES,
  getConditionalFields,
} from './designTypes';
import { getDefinition, GLOSSARY, searchGlossary } from './glossary';
import { ART_STYLES, GENRES, PROJECT_TYPES, TONES } from './suggestions';

describe('Design Types Data', () => {
  it('should have design types', () => {
    expect(DESIGN_TYPES.length).toBeGreaterThan(0);
    expect(DESIGN_TYPES).toContain('Character');
    expect(DESIGN_TYPES).toContain('Environment');
  });

  it('should have difficulties', () => {
    expect(DIFFICULTIES).toEqual(['Easy', 'Medium', 'Hard']);
  });

  it('should have conditional options for design types', () => {
    expect(CONDITIONAL_OPTIONS.Character).toBeDefined();
    expect(CONDITIONAL_OPTIONS.Character.role.length).toBeGreaterThan(0);
    expect(CONDITIONAL_OPTIONS.Environment.locationType.length).toBeGreaterThan(0);
  });

  it('should return conditional fields for Character', () => {
    const fields = getConditionalFields('Character');
    expect(fields.length).toBe(3);
    expect(fields[0]?.label).toBe('Character Role');
  });

  it('should return conditional fields for all design types', () => {
    for (const designType of DESIGN_TYPES) {
      const fields = getConditionalFields(designType);
      expect(fields.length).toBe(3);
      expect(fields[0]).toHaveProperty('key');
      expect(fields[0]).toHaveProperty('label');
      expect(fields[0]).toHaveProperty('options');
    }
  });

  it('should have breakdown categories', () => {
    expect(BREAKDOWN_CATEGORIES.length).toBeGreaterThan(0);
    expect(BREAKDOWN_CATEGORIES[0]).toHaveProperty('id');
    expect(BREAKDOWN_CATEGORIES[0]).toHaveProperty('name');
    expect(BREAKDOWN_CATEGORIES[0]).toHaveProperty('icon');
  });
});

describe('Suggestions Data', () => {
  it('should have project types', () => {
    expect(PROJECT_TYPES.length).toBeGreaterThan(0);
    expect(PROJECT_TYPES).toContain('AAA Video Game');
  });

  it('should have genres', () => {
    expect(GENRES.length).toBeGreaterThan(0);
    expect(GENRES).toContain('High Fantasy');
    expect(GENRES).toContain('Cyberpunk');
  });

  it('should have tones', () => {
    expect(TONES.length).toBeGreaterThan(0);
    expect(TONES).toContain('Epic');
    expect(TONES).toContain('Gritty');
  });

  it('should have art styles', () => {
    expect(ART_STYLES.length).toBeGreaterThan(0);
    expect(ART_STYLES).toContain('Photorealistic');
  });
});

describe('Clients Data', () => {
  it('should have client personalities', () => {
    expect(CLIENT_PERSONALITIES.length).toBeGreaterThan(0);
    expect(CLIENT_PERSONALITIES[0]).toHaveProperty('id');
    expect(CLIENT_PERSONALITIES[0]).toHaveProperty('name');
    expect(CLIENT_PERSONALITIES[0]).toHaveProperty('desc');
  });

  it('should generate client names', () => {
    const name = generateClientName();
    expect(typeof name).toBe('string');
    expect(name.split(' ').length).toBe(2);
  });

  it('should generate company names', () => {
    const name = generateCompanyName();
    expect(typeof name).toBe('string');
    expect(name.length).toBeGreaterThan(0);
    // Company names can have 2 or more words (e.g., "Acme Games" or "Acme Games Studio")
    expect(name.split(' ').length).toBeGreaterThanOrEqual(2);
  });

  it('should return random personality', () => {
    const personality = getRandomPersonality();
    expect(personality).toHaveProperty('id');
    expect(personality).toHaveProperty('name');
    expect(CLIENT_PERSONALITIES).toContainEqual(personality);
  });
});

describe('Glossary Data', () => {
  it('should have glossary entries', () => {
    expect(Object.keys(GLOSSARY).length).toBeGreaterThan(0);
  });

  it('should have definition for silhouette', () => {
    expect(GLOSSARY['silhouette']).toBeDefined();
    expect(typeof GLOSSARY['silhouette']).toBe('string');
  });

  it('should search glossary terms', () => {
    const results = searchGlossary('color');
    expect(results.length).toBeGreaterThan(0);
    results.forEach(([term]) => {
      expect(term.toLowerCase()).toContain('color');
    });
  });

  it('should return empty array for no matches', () => {
    const results = searchGlossary('xyznonexistent');
    expect(results).toEqual([]);
  });

  it('should get definition by term', () => {
    const def = getDefinition('silhouette');
    expect(def).toBe(GLOSSARY['silhouette']);
  });

  it('should return null for unknown term', () => {
    expect(getDefinition('unknownterm')).toBeNull();
  });

  it('should be case insensitive for getDefinition', () => {
    const def1 = getDefinition('SILHOUETTE');
    const def2 = getDefinition('silhouette');
    expect(def1).toBe(def2);
  });
});
