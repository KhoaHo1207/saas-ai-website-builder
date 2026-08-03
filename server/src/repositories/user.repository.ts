import { User, type IUser, type UserDocument } from "@/models/user.model.js";

export const userRepository = {
  findByEmail(email: string): Promise<UserDocument | null> {
    return User.findOne({ email });
  },

  findByEmailWithPassword(email: string): Promise<UserDocument | null> {
    return User.findOne({ email }).select("+password");
  },

  findByEmailWithVerificationOTP(email: string): Promise<UserDocument | null> {
    return User.findOne({ email }).select(
      "+verificationOTP +verificationOTPExpiresAt +verificationOTPFailedAttempts"
    );
  },

  findById(id: string): Promise<UserDocument | null> {
    return User.findById(id);
  },

  create(
    data: Pick<IUser, "name" | "email" | "password"> &
      Partial<
        Pick<
          IUser,
          | "verificationOTP"
          | "verificationOTPExpiresAt"
          | "verificationOTPFailedAttempts"
          | "verified"
        >
      >
  ): Promise<UserDocument> {
    return User.create(data);
  },

  existsByEmail(email: string): Promise<boolean> {
    return User.exists({ email }).then((doc) => doc !== null);
  },

  updateById(id: string, data: Partial<IUser>): Promise<UserDocument | null> {
    return User.findByIdAndUpdate(id, data, { new: true });
  },

  deleteById(id: string): Promise<UserDocument | null> {
    return User.findByIdAndDelete(id);
  },
};
