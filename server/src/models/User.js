import mongoose from "mongoose";
import { BLOOD_TYPES } from "../utils/constants.js";

const subSchema = new mongoose.Schema(
  { endpoint: String, keys: { p256dh: String, auth: String } },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    googleId: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    birthDate: Date,
    bloodType: { type: String, enum: BLOOD_TYPES },
    phone: String,
    lastDonationDate: { type: Date, default: null },
    profileComplete: { type: Boolean, default: false },
    pushSubscriptions: { type: [subSchema], default: [] },
  },
  { timestamps: true }
);

userSchema.index({ bloodType: 1, profileComplete: 1, lastDonationDate: 1 });

export const User = mongoose.model("User", userSchema);
