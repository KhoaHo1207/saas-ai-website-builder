import { type HydratedDocument, model, Schema } from "mongoose";

export interface IUser {
  name: string;
  email: string;
  password: string;
  verified: boolean;
  verificationOTP: string;
  verificationOTPExpiresAt: Date;
  verificationOTPFailedAttempts: number;
  resetPasswordOTP: string;
  resetPasswordOTPExpiresAt: Date;
  resetPasswordOTPFailedAttempts: number;
  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<IUser>;

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    verificationOTP: {
      type: String,
      default: "",
      select: false,
    },
    verificationOTPExpiresAt: {
      type: Date,
      default: () => new Date(0),
      select: false,
    },
    verificationOTPFailedAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    resetPasswordOTP: {
      type: String,
      default: "",
      select: false,
    },
    resetPasswordOTPExpiresAt: {
      type: Date,
      default: () => new Date(0),
      select: false,
    },
    resetPasswordOTPFailedAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const User = model<IUser>("User", userSchema);
