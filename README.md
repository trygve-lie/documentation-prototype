# documentation-prototype

A server-side rendered documentation site that serves markdown files as HTML. On startup it reads all `.md` files from the `docs/` and `elements/` directories, loads them into an in-memory SQLite database with full-text search, and exposes them via a Fastify server.

## Install

```sh
npm install
```

## Build

Bundle the client-side JS and CSS before starting the server:

```sh
npm run build
```

## Run

```sh
npm start
```

The server runs on `http://localhost:3000`.

## Development

```sh
npm run dev
```

Starts the server with `--watch`, so it restarts automatically on file changes.


## Handy:
 - https://www.aleksandrhovhannisyan.com/blog/local-code-embeds/