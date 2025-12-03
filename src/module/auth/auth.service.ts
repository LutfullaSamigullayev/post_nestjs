import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Auth } from "./model/user.schema";
import { CreateUserDto, LoginDto, VerifyDto } from "./dto/create-user.dto";
import * as bcrypt from "bcrypt";
import nodemailer from "nodemailer";
import { JwtService } from "@nestjs/jwt";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

@Injectable()
export class AuthService {
  private transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "samigullayevlutfulla@gmail.com",
      pass: process.env.APP_PASSWORD as string,
    },
  });
  constructor(
    @InjectModel(Auth.name) private authModel: Model<Auth>,
    private jwtService: JwtService
  ) {}

  async register(createUserDto: CreateUserDto): Promise<{ message: string }> {
    const { username, email, password } = createUserDto;

    const foundedUser = await this.authModel.findOne({email})

    if (foundedUser) {
      throw new UnauthorizedException("User is exits");
    }

    const hash = await bcrypt.hash(password, 10);
    const randomNumber = Array.from({ length: 6 }, () =>
      Math.floor(Math.random() * 10)
    ).join("");

    await this.transporter.sendMail({
      from: "samigullayevlutfulla@gmail.com",
      to: email,
      subject: "Post",
      text: `${randomNumber}`,
    });

    const time = Date.now() + 120000;

    const newUser = new this.authModel({
      username,
      email,
      password: hash,
      otp: randomNumber,
      otpTime: time,
    });

    await newUser.save();

    return { message: "Registered" };
  }

  async verify(verifyDto: VerifyDto): Promise<{ message: string }> {
    const { email, otp } = verifyDto;

    const foundedUser = await this.authModel.findOne({ email });

    if (!foundedUser) {
      throw new UnauthorizedException("User not found");
    }

    const time = Date.now();
    if (foundedUser.otpTime) {
      if (foundedUser.otpTime < time) {
        throw new BadRequestException("Otp time expired");
      }
    }

    if (foundedUser.otp === otp) {
      await this.authModel.findByIdAndUpdate(foundedUser.id, {
        otp: '',
        otpTime: 0,
        isVerify: true,
      });
    } else {
      throw new BadRequestException("Wrong otp");
    }

    return { message: "Verify" };
  }

  async login(loginDto: LoginDto): Promise<{ access_token: string }> {
    const { email, password } = loginDto;
    const foundedUser = await this.authModel.findOne({ email });

    if (!foundedUser) {
      throw new UnauthorizedException("User not found");
    }

    const decode = await bcrypt.compare(password, foundedUser.password);
    if (decode && foundedUser.isVerify) {
      const payload = { sub: foundedUser.id, username: foundedUser.username, role: foundedUser.role };
      return { access_token: await this.jwtService.signAsync(payload) };
    } else {
      throw new BadRequestException("Invalid password");
    }
  }

  async deleteUser(id: string): Promise<boolean> {
    const foundedUser = await this.authModel.findById(id);

    if (!foundedUser) {
      throw new UnauthorizedException("User not found");
    }
    await this.authModel.findByIdAndDelete(id);

    return true;
  }
}
