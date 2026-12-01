import mongoose from "mongoose";
import { BLOOD_TYPES } from "../utils/constants.js";

const schema = new mongoose.Schema(
  {
    patientName: { type: String, required: true, trim: true },
    bloodType: { type: String, enum: BLOOD_TYPES, required: true },
    bagsCount: { type: Number, min: 1, max: 20, required: true },
    contactPhone: { type: String, required: true },
    hospitalName: { type: String, required: true, trim: true },
    requesterIp: String,
    expiresAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

schema.index({ expiresAt: 1 });

export const BloodRequest = mongoose.model("BloodRequest", schema);
