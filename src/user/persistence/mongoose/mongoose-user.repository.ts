import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Role } from "../../../core/enums/role.enum";
import { CreateUserData, Pagination, User } from "../../domain/user";
import { UserRepository } from "../../domain/user-repository.interface";
import { UserDocument } from "./user.schema";

const toDomain = (doc: UserDocument): User => ({
  id: doc._id,
  name: doc.name,
  email: doc.email,
  passwordHash: doc.passwordHash,
  role: doc.role as Role,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

@Injectable()
export class MongooseUserRepository implements UserRepository {
  constructor(@InjectModel(UserDocument.name) private readonly model: Model<UserDocument>) {}

  async create(data: CreateUserData): Promise<User> {
    const doc = await this.model.create(data);
    return toDomain(doc.toObject());
  }

  async findById(id: string): Promise<User | null> {
    const doc = await this.model.findById(id).lean<UserDocument>().exec();
    return doc ? toDomain(doc) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const doc = await this.model.findOne({ email }).lean<UserDocument>().exec();
    return doc ? toDomain(doc) : null;
  }

  async findAll({ skip, take }: Pagination): Promise<User[]> {
    const docs = await this.model
      .find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(take)
      .lean<UserDocument[]>()
      .exec();
    return docs.map(toDomain);
  }

  async delete(id: string): Promise<boolean> {
    const { deletedCount } = await this.model.deleteOne({ _id: id }).exec();
    return deletedCount > 0;
  }
}
