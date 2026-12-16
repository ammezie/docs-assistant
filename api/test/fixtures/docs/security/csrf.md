---
title: CSRF protection
---

# CSRF protection

The shield middleware protects forms against cross-site request forgery. Every form must include the CSRF token, which the `csrfField()` helper renders as a hidden input.

## API requests

For requests from JavaScript, send the token in the `X-CSRF-TOKEN` header. Routes that only accept JSON from other servers can be excluded from the check.
