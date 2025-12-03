import { Injectable, NotFoundException } from "@nestjs/common";
import { CreatePostDto } from "./dto/create-post.dto";
import { UpdatePostDto } from "./dto/update-post.dto";
import { InjectModel } from "@nestjs/mongoose";
import { Post } from "./model/post.schema";
import { Model } from "mongoose";

@Injectable()
export class PostService {
  constructor(@InjectModel(Post.name) private postModel: Model<Post>) {}

  async create(
    createPostDto: CreatePostDto,
    authorId: string
  ): Promise<{ message: string }> {
    const post = new this.postModel({ ...createPostDto, authorId });
    await post.save();
    return { message: "Added new post" };
  }

  async findAll(): Promise<Post[]> {
    return await this.postModel.find().exec();
  }

  async findOne(id: string): Promise<Post> {
    const foundedPost = await this.postModel.findById(id);
    if (!foundedPost) throw new NotFoundException("Post not found");
    return foundedPost;
  }

  async update(id: string, updatePostDto: UpdatePostDto): Promise<Post> {
    const updatedPost = await this.postModel
      .findByIdAndUpdate(id, updatePostDto, { new: true })
      .exec();
    if (!updatedPost) {
      throw new NotFoundException("Post not found");
    }
    return updatedPost;
  }

  async remove(id: string): Promise<{ message: string }> {
    const foundedPost = await this.postModel.findById(id);
    if (!foundedPost) throw new NotFoundException("Post not found");
    await this.postModel.findByIdAndDelete(id).exec();
    return { message: "Deleted post" };
  }
}
