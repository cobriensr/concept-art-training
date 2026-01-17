export const GLOSSARY: Record<string, string> = {
  silhouette:
    'The overall outline or shape of a design when filled with solid color. Strong silhouettes are instantly recognizable.',
  'shape language':
    'Using geometric shapes (circles = friendly, triangles = aggressive, squares = stable) to communicate character or intent.',
  value:
    'The lightness or darkness of colors. Good value structure ensures readability at any size.',
  hue: 'The pure color (red, blue, green) independent of saturation or value.',
  saturation:
    'The intensity or purity of a color. Desaturated = muted/gray, Saturated = vivid/intense.',
  'complementary colors':
    'Colors opposite each other on the color wheel. Create strong contrast when paired.',
  'analogous colors': 'Colors adjacent on the color wheel. Create harmonious, cohesive palettes.',
  'focal point':
    'The area of a design that draws the eye first. Created through contrast, detail, or placement.',
  'negative space':
    'Empty areas around and between subjects. Equally important as positive space for composition.',
  'visual hierarchy':
    'Arranging elements to show importance. Guides viewer attention through the design.',
  turnaround:
    'Multiple views of a character/object (front, side, back, 3/4) for 3D modeling reference.',
  'model sheet':
    'Reference document showing character from multiple angles with construction notes.',
  'callout sheet': 'Detailed breakdown with annotations pointing to specific design elements.',
  keyframe:
    'A single illustration capturing a pivotal moment, often used for animation or cinematics.',
  'establishing shot': 'Wide environmental view that sets location, mood, and scale for a scene.',
  'diegetic ui':
    "Interface elements that exist within the game world (e.g., health shown on character's suit).",
  orthographic:
    'Views without perspective distortion - true top/front/side views for technical accuracy.',
  'hero asset': 'The primary, most detailed version of a design that receives the most attention.',
  kitbashing: 'Combining existing 3D models/parts to quickly create new designs.',
  greeble: 'Small detailed elements added to surfaces to create complexity and scale.',
  'subsurface scattering':
    'Light penetrating translucent materials (skin, wax, leaves) creating soft glow.',
  'ambient occlusion': 'Soft shadows in crevices and corners where surfaces meet.',
  'rim light':
    'Light from behind a subject creating a glowing edge, separating it from background.',
  'bounce light': 'Secondary light reflected from nearby surfaces onto the subject.',
  'form follows function':
    'Design principle where appearance should be determined by practical purpose.',
  'rule of thirds':
    'Compositional guideline placing key elements along lines dividing frame into thirds.',
  'golden ratio':
    'Mathematical proportion (~1.618) found in nature, used to create pleasing compositions.',
  'visual weight': 'How much attention an element attracts based on size, color, contrast, detail.',
  'leading lines': "Lines within composition that guide the viewer's eye toward focal points.",
  'color script':
    'Sequence of color palettes across scenes showing emotional/lighting progression.',
  'style guide':
    'Document defining visual rules (colors, shapes, proportions) for consistent design.',
  maquette: 'Small sculptural model used as 3D reference for drawing characters/creatures.',
  gesture: 'The essential movement, energy, or pose of a figure captured in quick strokes.',
  'line of action': 'A single curved line representing the main thrust/movement of a pose.',
  contrapposto: 'Pose where weight shifts to one leg, creating asymmetry and natural stance.',
  foreshortening: 'Technique showing depth by shortening forms that recede toward the viewer.',
};

/**
 * Search glossary terms
 */
export const searchGlossary = (query: string): Array<[string, string]> => {
  const lowerQuery = query.toLowerCase();
  return Object.entries(GLOSSARY).filter(([term]) => term.toLowerCase().includes(lowerQuery));
};

/**
 * Get definition for a term
 */
export const getDefinition = (term: string): string | null => {
  return GLOSSARY[term.toLowerCase()] ?? null;
};
