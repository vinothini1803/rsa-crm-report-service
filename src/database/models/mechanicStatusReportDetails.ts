import { DataTypes } from "sequelize";
import { sequelize } from "../connection";

const mechanicStatusReportDetails = sequelize.define(
  "mechanicStatusReportDetails",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    createdDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    userLogId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    aspCode: {
      type: DataTypes.STRING(60),
      allowNull: true,
    },
    mechanicName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    mechanicCode: {
      type: DataTypes.STRING(60),
      allowNull: true,
    },
    type: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    loginTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    status: {
      type: DataTypes.STRING(60),
      allowNull: true,
    },
    activeTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    awayTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    rmName: {
      type: DataTypes.STRING(255),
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
    paranoid: true,
  }
);

export default mechanicStatusReportDetails;
