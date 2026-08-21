import sequelize from "../config/database.js";
import User from "./User.js";
import Task from "./Task.js";

User.hasMany(Task, {
  foreignKey: {
    name: "userId",
    field: "user_id",
    allowNull: false,
  },
  onUpdate: "CASCADE",
  onDelete: "CASCADE",
});

Task.belongsTo(User, {
  foreignKey: {
    name: "userId",
    field: "user_id",
    allowNull: false,
  },
});

export { sequelize, User, Task };
