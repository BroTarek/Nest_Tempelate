import { randomUUID } from "crypto";
import { Entity, OptionalProps, PrimaryKey, Property } from "@mikro-orm/core";

@Entity({ tableName: "users" })
export class UserMikroEntity {
  [OptionalProps]?: "id" | "role" | "createdAt" | "updatedAt";

  @PrimaryKey({ type: "uuid" })
  id: string = randomUUID();

  @Property({ type: "string", length: 100 })
  name!: string;

  @Property({ type: "string", length: 255, unique: true })
  email!: string;

  @Property({ type: "string", length: 255, fieldName: "password_hash" })
  passwordHash!: string;

  @Property({ type: "string", length: 20 })
  role: string = "USER";

  @Property({ type: "datetime", fieldName: "created_at" })
  createdAt: Date = new Date();

  @Property({ type: "datetime", fieldName: "updated_at", onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
