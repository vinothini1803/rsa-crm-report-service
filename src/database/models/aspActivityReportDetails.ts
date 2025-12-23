import { DataTypes } from "sequelize";
import { sequelize } from "../connection";

const aspActivityReportDetails = sequelize.define(
  "aspActivityReportDetails",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    activityLogId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      unique: true,
    },
    activityId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    caseNumber: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    clientId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    clientName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    agentId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    agentName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    callCenterId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    callCenterName: {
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
    aspCode: {
      type: DataTypes.STRING(70),
      allowNull: true,
    },
    field: {
      type: DataTypes.STRING(255),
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
    userType: {
      type: DataTypes.STRING(70),
      allowNull: true,
    },
    remarks: {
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

export default aspActivityReportDetails;

