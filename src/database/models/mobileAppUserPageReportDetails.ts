import { DataTypes } from "sequelize";
import { sequelize } from "../connection";

const mobileAppUserPageReportDetails = sequelize.define(
  "mobileAppUserPageReportDetails",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    aspCode: {
      type: DataTypes.STRING(60),
      allowNull: true,
    },
    logType: {
      type: DataTypes.STRING(60),
      allowNull: true,
    },
    field: {
      type: DataTypes.STRING(60),
      allowNull: true,
    },
    userType: {
      type: DataTypes.STRING(60),
      allowNull: true,
    },
    oldValue: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    newValue: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    createdBy: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    city: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    caseId: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    service: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    subService: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    technicianName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    mobileNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    empCode: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    rmUserName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    vehicleNumber: {
      type: DataTypes.STRING(20),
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

export default mobileAppUserPageReportDetails;
