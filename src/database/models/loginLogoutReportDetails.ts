import { DataTypes } from "sequelize";
import { sequelize } from "../connection";

const loginLogoutReportDetails = sequelize.define(
  "loginLogoutReportDetails",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    userLogId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    role: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    fullName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    loginDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    logoutDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    callCenterName: {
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
  }
);

export default loginLogoutReportDetails;
