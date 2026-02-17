import express from "express";
import { graphqlHTTP } from "express-graphql";
import { schemaComposer } from "graphql-compose";
import mongoose from "mongoose";
import { UserModel } from "./models/user.model";

import { addModelToSchema } from "./utils";
import { TaskModel } from "./models/tasks.model";

try {
  await mongoose.connect(process.env.DB_URL!);
  console.log(`connected to database`);
} catch (ex) {
  console.log(`something went wrong`);
}

const UserTC = addModelToSchema(UserModel);
const TaskTC = addModelToSchema(TaskModel);

UserTC.addFields({
  tasks: {
    type: [TaskTC],
    resolve: (source) => TaskModel.find({ user: source._id }),
  },
});

TaskTC.addRelation("user", {
  resolver: () => UserTC.mongooseResolvers.dataLoader(),
  prepareArgs: {
    _id: (source: any) => {
      console.log({ source });
      return source.user.toHexString();
    },
  },
  projection: { user: 1 },
});

const schema = schemaComposer.buildSchema();

const PORT = 4000;
const app = express();

app.use(
  "/graphql",
  graphqlHTTP(async (request, response, graphQLParams) => {
    return {
      schema,
      graphiql: true,
      context: {
        req: request,
      },
    };
  }),
);

app.listen(PORT, () => {
  console.log(`The server is running at http://localhost:${PORT}/graphql`);
});
