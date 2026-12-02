/** Standalone DataSource for the TypeORM CLI (`npm run typeorm -- migration:*`). */
import "dotenv/config";
import { DataSource } from "typeorm";

export default new DataSource({
  type: "postgres",
  url: process.env.DATABASE_URL,
  entities: [__dirname + "/../../../**/*.typeorm-entity.{ts,js}"],
  migrations: [__dirname + "/migrations/*.{ts,js}"],
});
