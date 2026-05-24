import { Elysia } from "elysia";
import folderRoute from "./modules/folder/folder.route";
import fileRoute from "./modules/file/file.route";
import { testConnection } from "./storage/s3";

const app = new Elysia()
  .get("/health", () => ({ message: "ok" }))
  .get("/health/s3", async () => {
    const connected = await testConnection();
    return { connected, bucket: process.env.S3_BUCKET };
  })
  .group('/api/v1', app => app
    .use(folderRoute)
    .use(fileRoute)
  )
  .listen(process.env.APP_PORT || 3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
