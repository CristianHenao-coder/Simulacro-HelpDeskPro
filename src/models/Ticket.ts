import { Schema, model, models } from "mongoose";

const ticketSchema = new Schema(
  {
    title: { type: String,required: true, trim: true, }, 
    description: { type: String, required: true,},
    createdBy: {type: Schema.Types.ObjectId, ref: "User",  required: true},
    assignedTo: {type: Schema.Types.ObjectId,ref: "User"}, 
    status: {type: String,enum: ["open", "in_progress", "resolved", "closed"],default: "open",},
    priority: {type: String,enum: ["low", "medium", "high"],default: "medium", },
  },

  {
    timestamps: true,
    collection: "tickets",  
  }

);

const Ticket = models.Ticket || model("Ticket", ticketSchema);
export default Ticket;
