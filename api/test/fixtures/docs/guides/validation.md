---
title: Validation
---

# Validation

Kestrel validates request data with schemas. A schema describes the shape you expect, and the validator either returns typed data or throws an error that becomes a 422 response.

## Validating request bodies

Call `request.validate(schema)` inside a handler. Fields not in the schema are removed from the result, so handlers only ever see data they asked for.

```ts
const createPost = schema.object({
  title: schema.string().maxLength(120),
  body: schema.string(),
})

const data = await request.validate(createPost)
```

Validation errors list every failing field at once, not just the first, so a form can show all its errors together.

## File uploads

Uploaded files arrive as multipart form data. Validate them with the `file()` rule, which checks the size limit and the allowed extensions before your handler runs.

```ts
const avatarSchema = schema.object({
  avatar: schema.file({ size: '2mb', extnames: ['jpg', 'png', 'webp'] }),
})
```

A file over the size limit is rejected without being written to disk. To accept several files, use `schema.array(schema.file(...))`. Move a validated file to permanent storage with `file.moveToDisk()`.

## Custom error messages

Pass a messages object as the second argument to override the default text for any rule, for example a friendlier message when a required field is missing.
