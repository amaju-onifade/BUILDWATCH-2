export const NIGERIAN_RESIDENTIAL_TEMPLATE = [
  { name: 'Land Clearing & Excavation', order: 1 },
  { name: 'Foundation (Substructure)', order: 2 },
  { name: 'Oversite Concrete (DPC)', order: 3 },
  { name: 'Block Work (Superstructure)', order: 4 },
  { name: 'Lintel & Beam Level', order: 5 },
  { name: 'Roof Level (Carcase)', order: 6 },
  { name: 'Roof Covering', order: 7 },
  { name: 'Electrical & Plumbing (First Fix)', order: 8 },
  { name: 'Internal Finishing (Plastering)', order: 9 },
  { name: 'Wall & Floor Tiling', order: 10 },
  { name: 'General Painting & Fittings', order: 11 },
  { name: 'Final Handover & External Works', order: 12 },
] as const;

export type ProjectTemplate = typeof NIGERIAN_RESIDENTIAL_TEMPLATE;
