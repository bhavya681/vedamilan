import { Schema, models, model, type InferSchemaType, type Model } from "mongoose";
import { baseSchemaOptions } from "../base";

const prashnaQuerySchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    question: { type: String, required: true, trim: true, maxlength: 1000 },
    category: { type: String, required: true, trim: true, index: true },
    askedAt: { type: Date, required: true, index: true },
    timezone: { type: String, required: true, default: "Asia/Kolkata" },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    placeName: { type: String, default: null },
    ayanamsha: { type: String, required: true, default: "lahiri" },
    chart: { type: Schema.Types.Mixed, required: true },
    analysis: { type: Schema.Types.Mixed, required: true },
    aiInterpretation: { type: String, default: null },
    status: { type: String, enum: ["ACTIVE", "DELETED"], default: "ACTIVE", index: true },
    deletedAt: { type: Date, default: null },
  },
  baseSchemaOptions,
);

prashnaQuerySchema.index({ userId: 1, askedAt: -1 });
prashnaQuerySchema.index({ userId: 1, status: 1, askedAt: -1 });

export type PrashnaQueryDocument = InferSchemaType<typeof prashnaQuerySchema> & { _id: Schema.Types.ObjectId };
export const PrashnaQuery =
  (models.PrashnaQuery as Model<PrashnaQueryDocument>) ||
  model<PrashnaQueryDocument>("PrashnaQuery", prashnaQuerySchema, "prashna_queries");
