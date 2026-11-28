import mongoose from 'mongoose';

export const swipeKinds = ['LIKE', 'PASS', 'SKIP'];

const swipeSchema = new mongoose.Schema({
  deckId: { type: String, required: true },
  revision: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
  operationId: { type: String, required: true },
  kind: { type: String, enum: [...swipeKinds, 'UNDO'], required: true },
  profileId: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile', required: true },
  undoOf: { type: mongoose.Schema.Types.ObjectId, ref: 'Swipe', required() { return this.kind === 'UNDO'; } },
}, { versionKey: false });

swipeSchema.index({ deckId: 1, revision: 1 }, { unique: true });
swipeSchema.index({ deckId: 1, operationId: 1 }, { unique: true });

export const Swipe = mongoose.model('Swipe', swipeSchema);
