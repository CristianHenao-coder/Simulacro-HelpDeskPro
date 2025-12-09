export type UserRole = "client" | "agent";

export interface IUser {
  _id: string;
  cedula: string;
  name: string;
  email: string;
  password: string;   
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}