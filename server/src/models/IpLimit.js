import mongoose from "mongoose";

const schema = new mongoose.Schema({
  ipHash: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now, expires: 86400 },
});

export const IpLimit = mongoose.model("IpLimit", schema);
