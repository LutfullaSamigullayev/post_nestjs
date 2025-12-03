import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { UserRole } from "src/common/constants/role";

export type AuthModel = HydratedDocument<Auth>

@Schema({ versionKey: false })
export class Auth {
  @Prop()
  username: string;

  @Prop()
  email: string;

  @Prop()
  password: string;

  @Prop({ default: UserRole.USER })
  role: UserRole;

  @Prop()
  otp: string;

  @Prop()
  otpTime: number;

  @Prop({ nullable: true, default: false })
  isVerify: boolean;
}

export const AuthSchema = SchemaFactory.createForClass(Auth);
