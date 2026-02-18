import express from "express";
import { graphqlHTTP } from "express-graphql";
import { schemaComposer } from "graphql-compose";
import mongoose from "mongoose";

import cors from "cors";
import { UserModel } from "./models/user.model";
import { FavModel } from "./models/fav.model";
import { ProductModel } from "./models/product.model";
import { addModelToSchema } from "./utils";
import { defineAbilityFor } from "./casl/abilities";
import { accessibleBy } from "@casl/mongoose";

try {
  await mongoose.connect(process.env.DB_URL!);
  console.log(`connected to database`);
} catch (ex) {
  console.log(`something went wrong`);
}

const UserTC = addModelToSchema(UserModel);
const ProductTC = addModelToSchema(ProductModel);
const FavTC = addModelToSchema(FavModel);

schemaComposer.Query.addFields({
  customProducts: ProductTC.mongooseResolvers
    .findMany()
    .wrapResolve((next) => (rp) => {
      const ability = defineAbilityFor({ _id: "123", role: "admin" });

      console.log(rp.projection);

      return next(rp);
    }),
});

FavTC.addRelation("user", {
  resolver: () => UserTC.mongooseResolvers.dataLoader(),
  prepareArgs: {
    _id: (source: any) => source.userId,
  },
});
FavTC.addRelation("product", {
  resolver: () => ProductTC.mongooseResolvers.dataLoader(),
  prepareArgs: {
    _id: (source: any) => source.productId,
  },
});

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
      },
    };
  }),
);

app.listen(PORT, () => {
  console.log(`The server is running at http://localhost:${PORT}/graphql`);
});
