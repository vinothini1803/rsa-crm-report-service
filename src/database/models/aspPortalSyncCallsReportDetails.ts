import { DataTypes } from "sequelize";
import { sequelize } from "../connection";

const aspPortalSyncCallsReportDetails = sequelize.define(
  "aspPortalSyncCallsReportDetails",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    apiLogId: {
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
    caseStatus: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    activityId: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    request: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    response: {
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

export default aspPortalSyncCallsReportDetails;
