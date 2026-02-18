# Field-Level Permission Checking

## Overview

The authorization system now checks if a user requests fields they don't have permission to access and throws an error **before** executing the query. This provides better security and clearer error messages to users.

## How It Works

### 1. Field Extraction
When a GraphQL query is executed, the system extracts all requested fields from the query using the `getRequestedFields()` function.

### 2. Permission Check
Before executing the resolver:
- Gets the list of allowed fields using CASL's `accessibleFieldsBy()`
- Compares requested fields against allowed fields
- If any requested field is not allowed, throws an error immediately

### 3. Safety Filter (Fallback)
After the resolver executes, the system still applies field filtering using `_.pick()` as a safety measure.

## Example Scenario

### Permissions Setup (permissions/index.ts)
```typescript
export function defineAbilityFor(user: UserDocument) {
  const { can, cannot, build } = new AbilityBuilder(createMongoAbility);
  
  // User can read these fields from Product
  can("read", ProductModel, ["price", "productName"], { price: { $gt: 200 } });
  
  // User CANNOT read actualPrice field
  cannot("read", ProductModel, ["actualPrice"]);
  
  return build();
}
```

### Query Examples

#### ✅ Allowed Query (Success)
```graphql
query {
  productMany {
    _id
    productName
    price
  }
}
```
**Result:** Returns products with allowed fields

#### ❌ Forbidden Query (Error)
```graphql
query {
  productMany {
    _id
    productName
    price
    actualPrice  # This field is forbidden!
  }
}
```
**Result:** 
```json
{
  "errors": [
    {
      "message": "Access denied: You do not have permission to access the following field(s): actualPrice"
    }
  ]
}
```

## Benefits

1. **Early Detection**: Errors are thrown before database queries execute
2. **Clear Error Messages**: Users know exactly which fields they cannot access
3. **Better Security**: Prevents unauthorized field access attempts
4. **Performance**: Avoids unnecessary database queries for forbidden requests
5. **Developer Experience**: Clear feedback during development

## Testing

To test this feature:

1. Start the server:
```bash
bun run dev
```

2. Open GraphiQL at `http://localhost:4000/graphql`

3. Try querying a forbidden field:
```graphql
query {
  productMany {
    actualPrice
  }
}
```

4. You should see an error message indicating the field is not accessible

## Implementation Details

### Key Functions

**`getRequestedFields(info: GraphQLResolveInfo): Set<string>`**
- Recursively traverses the GraphQL selection set
- Extracts all requested field names
- Handles fragments and nested selections
- Skips GraphQL meta fields (starting with `__`)

**`wrapWithAuthorization(model)`**
- Checks requested fields against allowed fields
- Throws error if forbidden fields are requested
- Applies field filtering as a safety measure after execution

### Code Location
- Main implementation: `utils.ts`
- Permission definitions: `permissions/index.ts`
- Context setup: `index.ts`

