import { DataTypes } from "sequelize";
import { sequelize } from "../connection";

const commentsDataReportDetails = sequelize.define(
  "commentsDataReportDetails",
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
    },
    createdDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    caseId: {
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
    subject: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    fullName: {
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

export default commentsDataReportDetails;
