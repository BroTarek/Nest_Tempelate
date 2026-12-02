/**
 * Must be the FIRST import in main.ts. Module decorators are evaluated at import
 * time (e.g. DB_ORM selects which ORM module is imported), so .env has to be
 * loaded before app.module is required. ConfigModule still validates everything.
 */
import { config } from "dotenv";

config();
