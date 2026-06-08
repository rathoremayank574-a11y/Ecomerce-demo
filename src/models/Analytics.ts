import mongoose, { HydratedDocument, Model, Schema, Types } from 'mongoose';

export type DeviceType = 'mobile' | 'tablet' | 'desktop' | 'unknown';

export interface ClickAnalyticsAttrs {
  productId: Types.ObjectId;
  targetPlatform: string;
  timestamp: Date;
  deviceType: DeviceType;
  referrer: string;
}

export type ClickAnalyticsDocument = HydratedDocument<ClickAnalyticsAttrs>;

const clickAnalyticsSchema = new Schema<ClickAnalyticsAttrs>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'ProductAffiliate', required: true, index: true },
    targetPlatform: { type: String, required: true, index: true, trim: true },
    timestamp: { type: Date, default: Date.now, index: true },
    deviceType: {
      type: String,
      enum: ['mobile', 'tablet', 'desktop', 'unknown'],
      default: 'unknown',
      index: true
    },
    referrer: { type: String, default: 'direct', trim: true }
  },
  { timestamps: true }
);

clickAnalyticsSchema.index({ productId: 1, timestamp: -1 });
clickAnalyticsSchema.index({ targetPlatform: 1, timestamp: -1 });

export const ClickAnalytics: Model<ClickAnalyticsAttrs> =
  (mongoose.models.ClickAnalytics as Model<ClickAnalyticsAttrs> | undefined) ??
  mongoose.model<ClickAnalyticsAttrs>('ClickAnalytics', clickAnalyticsSchema);
