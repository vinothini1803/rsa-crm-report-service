import { DataTypes } from "sequelize";
import { sequelize } from "../connection";

const aspRejectionReportDetails = sequelize.define(
  "aspRejectionReportDetails",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    activityId: {
      type: DataTypes.INTEGER.UNSIGNED,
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
    createdDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    accountName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    currentContactName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    currentContactNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    voiceOfCustomer: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    breakdownLocation: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    area: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    state: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    zipCode: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    locationType: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    nearestCity: {
      type: DataTypes.STRING(199),
      allowNull: true,
    },
    rmId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    rmName: {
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
      type: DataTypes.STRING(60),
      allowNull: true,
    },
    aspContactName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    rejectedReason: {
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

export default aspRejectionReportDetails;
