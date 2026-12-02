import { Column, DataType, Default, Model, PrimaryKey, Table, Unique } from "sequelize-typescript";

@Table({ tableName: "users", underscored: true, timestamps: true })
export class UserSequelizeModel extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  id: string;

  @Column({ type: DataType.STRING(100), allowNull: false })
  name: string;

  @Unique
  @Column({ type: DataType.STRING(255), allowNull: false })
  email: string;

  @Column({ type: DataType.STRING(255), allowNull: false })
  passwordHash: string;

  @Default("USER")
  @Column({ type: DataType.STRING(20), allowNull: false })
  role: string;

  createdAt: Date;
  updatedAt: Date;
}
