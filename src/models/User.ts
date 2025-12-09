import { Schema, model, models } from "mongoose";

export type UserRole = "client" | "agent";

const userSchema = new Schema(
  {
    cedula: {type: String,required: true,unique: true,},
    name: {type: String,required: true},
    email: {type: String,required: true,unique: true,lowercase: true,},
    password: {type: String,required: true,},
    role: {type: String, enum: ["client", "agent"],default: "client", },
    isActive: {type: Boolean,default: true },
  },
  {
    timestamps: true,
    collection: "users",
  }
);

const User = models.User || model("User", userSchema);
export default User;