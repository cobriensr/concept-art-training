import { describe, expect, it, vi } from 'vitest';
import { DESIGN_TYPES, getConditionalFields } from '../data';
import { DIFFICULTIES, INITIAL_FORM_DATA, randomizeFormData } from '../utils/Formdata';

// We need to mock the data module to test branch coverage for lines 55-57
vi.mock('../data', async importOriginal => {
  const actual = await importOriginal<typeof import('../data')>();
  return {
    ...actual,
    getConditionalFields: vi.fn(actual.getConditionalFields),
  };
});

describe('formData', () => {
  describe('INITIAL_FORM_DATA', () => {
    it('should have Character as default designType', () => {
      expect(INITIAL_FORM_DATA.designType).toBe('Character');
    });

    it('should have Medium as default difficulty', () => {
      expect(INITIAL_FORM_DATA.difficulty).toBe('Medium');
    });

    it('should have all required fields', () => {
      expect(INITIAL_FORM_DATA).toHaveProperty('designType');
      expect(INITIAL_FORM_DATA).toHaveProperty('difficulty');
      expect(INITIAL_FORM_DATA).toHaveProperty('projectType');
      expect(INITIAL_FORM_DATA).toHaveProperty('genre');
      expect(INITIAL_FORM_DATA).toHaveProperty('tone');
      expect(INITIAL_FORM_DATA).toHaveProperty('artStyle');
      expect(INITIAL_FORM_DATA).toHaveProperty('targetAudience');
      expect(INITIAL_FORM_DATA).toHaveProperty('assetPriority');
      expect(INITIAL_FORM_DATA).toHaveProperty('deliverableType');
      expect(INITIAL_FORM_DATA).toHaveProperty('technicalContext');
    });

    it('should have empty optional fields', () => {
      expect(INITIAL_FORM_DATA.era).toBe('');
      expect(INITIAL_FORM_DATA.culture).toBe('');
      expect(INITIAL_FORM_DATA.twist).toBe('');
    });

    it('should have empty conditional fields', () => {
      expect(INITIAL_FORM_DATA.conditionalField1).toBe('');
      expect(INITIAL_FORM_DATA.conditionalField2).toBe('');
      expect(INITIAL_FORM_DATA.conditionalField3).toBe('');
    });
  });

  describe('DIFFICULTIES', () => {
    it('should have exactly 3 difficulty levels', () => {
      expect(DIFFICULTIES).toHaveLength(3);
    });

    it('should contain Easy, Medium, and Hard', () => {
      expect(DIFFICULTIES).toContain('Easy');
      expect(DIFFICULTIES).toContain('Medium');
      expect(DIFFICULTIES).toContain('Hard');
    });

    it('should be readonly', () => {
      expect(DIFFICULTIES[0]).toBe('Easy');
      expect(DIFFICULTIES[1]).toBe('Medium');
      expect(DIFFICULTIES[2]).toBe('Hard');
    });
  });

  describe('randomizeFormData', () => {
    it('should return a valid FormData object', () => {
      const result = randomizeFormData();

      expect(result).toHaveProperty('designType');
      expect(result).toHaveProperty('difficulty');
      expect(result).toHaveProperty('projectType');
      expect(result).toHaveProperty('genre');
    });

    it('should return a valid design type', () => {
      const result = randomizeFormData();

      expect(DESIGN_TYPES).toContain(result.designType);
    });

    it('should return a valid difficulty', () => {
      const result = randomizeFormData();

      expect(['Easy', 'Medium', 'Hard']).toContain(result.difficulty);
    });

    it('should set conditional fields as strings', () => {
      for (let i = 0; i < 20; i++) {
        const result = randomizeFormData();

        expect(typeof result.conditionalField1).toBe('string');
        expect(typeof result.conditionalField2).toBe('string');
        expect(typeof result.conditionalField3).toBe('string');
      }
    });

    it('should always have empty optional fields', () => {
      const result = randomizeFormData();

      expect(result.era).toBe('');
      expect(result.culture).toBe('');
      expect(result.twist).toBe('');
    });

    it('should produce variety over multiple calls', () => {
      const designTypes = new Set<string>();
      const difficulties = new Set<string>();

      for (let i = 0; i < 50; i++) {
        const result = randomizeFormData();
        designTypes.add(result.designType);
        difficulties.add(result.difficulty);
      }

      expect(designTypes.size).toBeGreaterThan(1);
      expect(difficulties.size).toBeGreaterThan(1);
    });

    it('should handle Character design type with conditional fields', () => {
      const results: ReturnType<typeof randomizeFormData>[] = [];

      for (let i = 0; i < 50; i++) {
        const result = randomizeFormData();
        if (result.designType === 'Character') {
          results.push(result);
        }
      }

      // If we got Character results, verify conditional fields are defined
      if (results.length > 0) {
        const charResult = results[0];
        expect(charResult).toBeDefined();
        expect(charResult?.conditionalField1).toBeDefined();
      }
    });

    it('should handle all design types gracefully', () => {
      for (let i = 0; i < 30; i++) {
        const result = randomizeFormData();

        // All conditional fields should be strings, even if empty
        expect(typeof result.conditionalField1).toBe('string');
        expect(typeof result.conditionalField2).toBe('string');
        expect(typeof result.conditionalField3).toBe('string');
      }
    });

    it('should return all required form fields with values', () => {
      const result = randomizeFormData();

      expect(result.projectType).toBeDefined();
      expect(result.genre).toBeDefined();
      expect(result.tone).toBeDefined();
      expect(result.artStyle).toBeDefined();
      expect(result.targetAudience).toBeDefined();
      expect(result.assetPriority).toBeDefined();
      expect(result.deliverableType).toBeDefined();
      expect(result.technicalContext).toBeDefined();

      expect(result.projectType.length).toBeGreaterThan(0);
      expect(result.genre.length).toBeGreaterThan(0);
      expect(result.tone.length).toBeGreaterThan(0);
    });

    it('should cover multiple design types', () => {
      const seenTypes = new Set<string>();

      for (let i = 0; i < 100; i++) {
        const result = randomizeFormData();
        seenTypes.add(result.designType);

        // Verify conditional fields are valid strings
        if (result.conditionalField1 !== '') {
          expect(result.conditionalField1.length).toBeGreaterThan(0);
        }
      }

      expect(seenTypes.size).toBeGreaterThan(3);
    });

    // NEW TESTS FOR COVERAGE - Lines 55-57 (conditional field ternaries)

    it('should populate all three conditional fields for design types with full configs', () => {
      // Run multiple times to cover different design types
      for (let i = 0; i < 100; i++) {
        const result = randomizeFormData();
        const conditionalFields = getConditionalFields(result.designType);

        // If the design type has conditional fields, they should be populated
        if (conditionalFields.length >= 1) {
          expect(result.conditionalField1.length).toBeGreaterThan(0);
        }
        if (conditionalFields.length >= 2) {
          expect(result.conditionalField2.length).toBeGreaterThan(0);
        }
        if (conditionalFields.length >= 3) {
          expect(result.conditionalField3.length).toBeGreaterThan(0);
        }
      }
    });

    it('should handle design types with varying conditional field counts', () => {
      // Test each design type explicitly
      const allDesignTypes = [...DESIGN_TYPES];

      for (const designType of allDesignTypes) {
        const conditionalFields = getConditionalFields(designType);

        // Verify the structure is correct
        expect(Array.isArray(conditionalFields)).toBe(true);

        // Each field config should have required properties
        conditionalFields.forEach(field => {
          expect(field).toHaveProperty('key');
          expect(field).toHaveProperty('label');
          expect(field).toHaveProperty('options');
          expect(Array.isArray(field.options)).toBe(true);
          expect(field.options.length).toBeGreaterThan(0);
        });
      }
    });

    it('should ensure conditional field values come from valid options', () => {
      for (let i = 0; i < 50; i++) {
        const result = randomizeFormData();
        const conditionalFields = getConditionalFields(result.designType);

        if (conditionalFields[0] && result.conditionalField1) {
          expect(conditionalFields[0].options).toContain(result.conditionalField1);
        }
        if (conditionalFields[1] && result.conditionalField2) {
          expect(conditionalFields[1].options).toContain(result.conditionalField2);
        }
        if (conditionalFields[2] && result.conditionalField3) {
          expect(conditionalFields[2].options).toContain(result.conditionalField3);
        }
      }
    });
  });

  describe('getConditionalFields edge cases', () => {
    it('should return empty array for unknown design type', () => {
      // Test defensive code path with invalid input
      // @ts-expect-error - intentionally testing with invalid design type
      const result = getConditionalFields('InvalidType');
      expect(result).toEqual([]);
    });

    it('should return array for all valid design types', () => {
      for (const designType of DESIGN_TYPES) {
        const result = getConditionalFields(designType);
        expect(Array.isArray(result)).toBe(true);
        expect(result.length).toBeGreaterThan(0);
      }
    });

    it('should return consistent results for same design type', () => {
      for (const designType of DESIGN_TYPES) {
        const result1 = getConditionalFields(designType);
        const result2 = getConditionalFields(designType);
        expect(result1).toEqual(result2);
      }
    });
  });

  describe('randomizeFormData conditional field branches', () => {
    it('should set empty string for conditionalField1 when no fields available', () => {
      // Mock getConditionalFields to return empty array for this call
      vi.mocked(getConditionalFields).mockReturnValueOnce([]);

      const result = randomizeFormData();

      expect(result.conditionalField1).toBe('');
      expect(result.conditionalField2).toBe('');
      expect(result.conditionalField3).toBe('');
    });

    it('should set empty string for conditionalField2 and conditionalField3 when only 1 field available', () => {
      // Mock getConditionalFields to return only 1 field for this call
      vi.mocked(getConditionalFields).mockReturnValueOnce([
        { key: 'conditionalField1', label: 'Test Field 1', options: ['Option1', 'Option2'] },
      ]);

      const result = randomizeFormData();

      expect(result.conditionalField1).not.toBe('');
      expect(result.conditionalField2).toBe('');
      expect(result.conditionalField3).toBe('');
    });

    it('should set empty string for conditionalField3 when only 2 fields available', () => {
      // Mock getConditionalFields to return only 2 fields for this call
      vi.mocked(getConditionalFields).mockReturnValueOnce([
        { key: 'conditionalField1', label: 'Test Field 1', options: ['Option1', 'Option2'] },
        { key: 'conditionalField2', label: 'Test Field 2', options: ['OptionA', 'OptionB'] },
      ]);

      const result = randomizeFormData();

      expect(result.conditionalField1).not.toBe('');
      expect(result.conditionalField2).not.toBe('');
      expect(result.conditionalField3).toBe('');
    });

    it('should populate all conditional fields when all 3 fields available', () => {
      // Mock getConditionalFields to return all 3 fields for this call
      vi.mocked(getConditionalFields).mockReturnValueOnce([
        { key: 'conditionalField1', label: 'Test Field 1', options: ['Option1', 'Option2'] },
        { key: 'conditionalField2', label: 'Test Field 2', options: ['OptionA', 'OptionB'] },
        { key: 'conditionalField3', label: 'Test Field 3', options: ['OptionX', 'OptionY'] },
      ]);

      const result = randomizeFormData();

      expect(result.conditionalField1).not.toBe('');
      expect(result.conditionalField2).not.toBe('');
      expect(result.conditionalField3).not.toBe('');
    });
  });
});
