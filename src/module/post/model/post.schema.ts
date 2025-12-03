import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type PostModel = HydratedDocument<Post>

@Schema({ versionKey: false })
export class Post {
    @Prop()
    title: string;

    @Prop()
    content: string;

    @Prop()
    authorId: string;
}

export const PostSchema = SchemaFactory.createForClass(Post);