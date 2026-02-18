# Authorization Refactoring Summary

## Overview
Refactored the authorization logic to use a single, reusable resolver wrapper that applies to all GraphQL operations across all models.

## Changes Made

### 1. Created Universal Authorization Wrapper (`utils.ts`)

**Function:** `wrapWithAuthorization(model)`

This single function handles all authorization scenarios:

- **Read Operations** (findById, findByIds, findOne, findMany, count, connection, pagination)
  - Checks `read` permission
  - Applies record-level filtering using CASL's `accessibleBy()`
  - Applies field-level filtering using CASL's `accessibleFieldsBy()`
  - Handles both single items and arrays

- **Create Operations** (createOne, createMany)
  - Checks `create` permission

- **Update Operations** (updateById, updateOne, updateMany)
  - Checks `update` permission

- **Delete Operations** (removeById, removeOne, removeMany)
  - Checks `delete` permission

### 2. Updated `addModelToSchema()` Function

The function now:
1. Creates a single `authWrapper` instance for each model
2. Applies this wrapper to **all** query resolvers (7 resolvers)
3. Applies this wrapper to **all** mutation resolvers (8 resolvers)

**Before:** Only `findMany` had authorization
**After:** All 15 resolvers have comprehensive authorization

### 3. Updated Models

- **FavModel**: Added CASL plugins (`accessibleFieldsPlugin`, `accessibleRecordsPlugin`)
- **UserModel**: Already had CASL plugins ✓
- **ProductModel**: Already had CASL plugins ✓

## Benefits

1. **DRY Principle**: Single source of truth for authorization logic
2. **Consistency**: All models get the same authorization behavior automatically
3. **Maintainability**: Changes to authorization logic only need to be made in one place
4. **Comprehensive**: All CRUD operations are now protected, not just queries
5. **Automatic**: New models added via `addModelToSchema()` automatically get full authorization

## How It Works

```typescript
// 1. Define abilities in permissions/index.ts
export function defineAbilityFor(user: UserDocument) {
  const { can, cannot, build } = new AbilityBuilder(createMongoAbility);
  can("read", UserModel);
  can("read", ProductModel, ["price", "productName"], { price: { $gt: 200 } });
  cannot("read", ProductModel, ["actualPrice"]);
  // ... more rules
  return build();
}

// 2. Add model to schema (authorization is automatic)
const UserTC = addModelToSchema(UserModel);
const ProductTC = addModelToSchema(ProductModel);
const FavTC = addModelToSchema(FavModel);

// 3. Context provides ability to resolvers
context: {
  req: request,
  user,
  ability: defineAbilityFor(user as UserDocument),
}
```

## Testing

To verify the refactoring works:

1. Start the server: `bun run dev`
2. Open GraphiQL at `http://localhost:4000/graphql`
3. Test queries with different permissions
4. Verify field-level filtering works (e.g., `actualPrice` should be filtered out)
5. Test mutations to ensure create/update/delete permissions are enforced

## Next Steps

1. Add more granular permissions in `permissions/index.ts`
2. Consider adding role-based access control (RBAC)
3. Add unit tests for the authorization wrapper
4. Consider adding audit logging for authorization failures

