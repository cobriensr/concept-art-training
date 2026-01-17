import {
  ART_STYLES,
  ASSET_PRIORITIES,
  DELIVERABLE_TYPES,
  DESIGN_TYPES,
  GENRES,
  PROJECT_TYPES,
  TARGET_AUDIENCES,
  TECHNICAL_CONTEXTS,
  TONES,
  getConditionalFields,
} from '../data';
import type { Difficulty, FormData } from '../types';
import { randomFrom } from '../utils/helpers';

const DIFFICULTIES: readonly Difficulty[] = ['Easy', 'Medium', 'Hard'] as const;

export const INITIAL_FORM_DATA: FormData = {
  designType: 'Character',
  difficulty: 'Medium',
  projectType: 'AAA Video Game',
  genre: 'High Fantasy',
  tone: 'Epic',
  artStyle: 'Semi-realistic',
  targetAudience: 'Teen (13-17)',
  assetPriority: 'Hero Asset (Primary Focus)',
  deliverableType: '2D Illustration',
  technicalContext: 'Current-Gen Console',
  era: '',
  culture: '',
  twist: '',
  conditionalField1: '',
  conditionalField2: '',
  conditionalField3: '',
};

export function randomizeFormData(): FormData {
  const designType = randomFrom([...DESIGN_TYPES]);
  const conditionalFields = getConditionalFields(designType);

  return {
    designType,
    difficulty: randomFrom([...DIFFICULTIES]),
    projectType: randomFrom([...PROJECT_TYPES]),
    genre: randomFrom([...GENRES]),
    tone: randomFrom([...TONES]),
    artStyle: randomFrom([...ART_STYLES]),
    targetAudience: randomFrom([...TARGET_AUDIENCES]),
    assetPriority: randomFrom([...ASSET_PRIORITIES]),
    deliverableType: randomFrom([...DELIVERABLE_TYPES]),
    technicalContext: randomFrom([...TECHNICAL_CONTEXTS]),
    era: '',
    culture: '',
    twist: '',
    conditionalField1: conditionalFields[0] ? randomFrom([...conditionalFields[0].options]) : '',
    conditionalField2: conditionalFields[1] ? randomFrom([...conditionalFields[1].options]) : '',
    conditionalField3: conditionalFields[2] ? randomFrom([...conditionalFields[2].options]) : '',
  };
}

export { DIFFICULTIES };
