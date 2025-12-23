import { DataTypes } from "sequelize";
import { sequelize } from "../connection";

const reportSyncTables = sequelize.define(
  "reportSyncTables",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    tableName: {
      type: DataTypes.STRING(199),
      allowNull: true,
    },
    entityId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    isSynced: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: "0 = Not Synced, 1 = Sync Running",
    },
    errors: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    collate: "utf8mb4_general_ci",
    timestamps: true,
  }
);

export default reportSyncTables;
