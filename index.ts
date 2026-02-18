import cors from "cors";
import express from "express";
import { graphqlHTTP } from "express-graphql";
import { schemaComposer } from "graphql-compose";
import mongoose from "mongoose";

import { accessibleFieldsPlugin } from "@casl/mongoose";
import { UserModel, type UserDocument } from "./models/user.model";
import { defineAbilityFor } from "./permissions";
import "./schemas/register";

try {
  mongoose.plugin((schema) => {
    schema.plugin(accessibleFieldsPlugin);
  });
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
    const user = await UserModel.findOne({ name: "rafeeq" });
    return {
      schema,
      graphiql: true,
      context: {
        req: request,
        user,
        ability: defineAbilityFor(user as UserDocument),
      },
    };
  }),
);

app.listen(PORT, () => {
  console.log(`The server is running at http://localhost:${PORT}/graphql`);
});
