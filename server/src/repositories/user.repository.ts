import { User, type IUser, type UserDocument } from "@/models/user.model.js";

export const userRepository = {
  findByEmail(email: string): Promise<UserDocument | null> {
    return User.findOne({ email });
  },

  /** Dùng cho login — cần lấy cả password (select: false mặc định). */
  findByEmailWithPassword(email: string): Promise<UserDocument | null> {
    return User.findOne({ email }).select("+password");
  },

  findById(id: string): Promise<UserDocument | null> {
    return User.findById(id);
  },

  create(data: Pick<IUser, "name" | "email" | "password">): Promise<UserDocument> {
    return User.create(data);
  },

  existsByEmail(email: string): Promise<boolean> {
    return User.exists({ email }).then((doc) => doc !== null);
  },
};
