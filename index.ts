import cors from "cors";
import express from "express";
import { graphqlHTTP } from "express-graphql";
import { schemaComposer } from "graphql-compose";
import mongoose from "mongoose";

import "./schemas/register";
import { UserModel } from "./models/user.model";

try {
  await mongoose.connect(process.env.DB_URL!);
  console.log(`connected to database`);
} catch (ex) {
  console.log(`something went wrong`);
}

const schema = schemaComposer.buildSchema();

const PORT = 4000;
const app = express();

app.use(cors({ origin: "*" }));

app.use(
  "/graphql",
  graphqlHTTP(async (request, response, graphQLParams) => {
    return {
      schema,
      graphiql: true,
      context: {
        req: request,
        user: await UserModel.find({ name: "rafeeq" }),
      },
    };
  }),
);

app.listen(PORT, () => {
  console.log(`The server is running at http://localhost:${PORT}/graphql`);
});
