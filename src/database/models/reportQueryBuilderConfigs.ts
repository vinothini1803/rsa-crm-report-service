import { DataTypes } from "sequelize";
import { sequelize } from "../connection";
import { ReportColumns } from ".";

const reportQueryBuilderConfigs = sequelize.define(
  "reportQueryBuilderConfigs",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    reportColumnId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: "reportColumns",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    conditionTypeId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    inputTypeId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    createdById: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    updatedById: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    deletedById: {
      type: DataTypes.INTEGER.UNSIGNED,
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

//Relationships ---------------------------------
ReportColumns.hasMany(reportQueryBuilderConfigs, {
  foreignKey: "reportColumnId",
});

export default reportQueryBuilderConfigs;
