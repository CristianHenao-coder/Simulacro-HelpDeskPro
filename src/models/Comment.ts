import { Schema, model, models } from "mongoose";

const commentSchema = new Schema(
  {
    ticketId: {type: Schema.Types.ObjectId,ref: "Ticket",required: true,},
    author: {type: Schema.Types.ObjectId, ref: "User" },
    message: {type: String,required: true},
    
  },
  {
    timestamps: true,
    collection: "comments",
  }
);

const Comment = models.Comment || model("Comment", commentSchema);
export default Comment;
