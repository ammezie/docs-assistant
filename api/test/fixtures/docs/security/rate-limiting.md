---
title: Rate limiting
---

# Rate limiting

The limiter throttles requests per client, by IP address or by user ID. When a client goes over its limit, the response is 429 Too Many Requests with a `Retry-After` header.

## Defining limits

Define a limit as a number of requests per duration, such as 10 requests per minute, and apply it to a route or a group as middleware.
