import { createSeedProducts } from '../data.js';

export const products = createSeedProducts();

export const state = {
  editingDraft: null,
  isNewProduct: false,
  activeTab: 'specs',
  activeMediaVariantId: null,
  isDirty: false,
  fieldErrors: {},
  docUndoStack: [],
  docRedoStack: [],
  mobilePreviewDesc: false
};
