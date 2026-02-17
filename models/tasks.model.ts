import { model, Schema, Document } from "mongoose";

interface ITask {
  user: Schema.Types.ObjectId;
  task: string;
  status: boolean;
}

interface ITaskDocument extends ITask, Document {}

const schema = new Schema<ITaskDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User" },
    task: { type: String, required: true },
    status: { type: Boolean, default: false, required: true },
  },
  { timestamps: true },
);

export const TaskModel = model<ITaskDocument>("Task", schema);
