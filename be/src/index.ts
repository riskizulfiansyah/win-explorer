import { Elysia } from "elysia";
import folderRoute from "./modules/folder/folder.route";

const app = new Elysia()
  .get("/health", () => ({ message: "ok" }))
  .group('/api/v1', app => app
    .use(folderRoute)
  )
  .listen(process.env.APP_PORT || 3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
