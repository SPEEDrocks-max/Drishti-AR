import { DataTypes, Model } from 'sequelize';
import bcrypt from 'bcrypt';
import { sequelize } from '../config/db.js';

export class User extends Model {
  async verifyPassword(plain) {
    return bcrypt.compare(plain, this.passwordHash);
  }
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
      validate: {
        isEmail: true,
      },
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'password_hash',
    },
    name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    underscored: true,
    hooks: {
      async beforeCreate(user) {
        if (user.passwordHash && !user.passwordHash.startsWith('$2')) {
          const saltRounds = Number(process.env.BCRYPT_ROUNDS || 10);
          user.passwordHash = await bcrypt.hash(user.passwordHash, saltRounds);
        }
      },
      async beforeUpdate(user) {
        if (user.changed('passwordHash') && !user.passwordHash.startsWith('$2')) {
          const saltRounds = Number(process.env.BCRYPT_ROUNDS || 10);
          user.passwordHash = await bcrypt.hash(user.passwordHash, saltRounds);
        }
      },
    },
  }
);

