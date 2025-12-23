import { DataTypes } from "sequelize";
import { sequelize } from "../connection";

const remindersReportDetails = sequelize.define(
  "remindersReportDetails",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    reminderId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    subject: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    owner: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    priority: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    type: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    relatedTo: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    relatedId: {
      type: DataTypes.STRING(100),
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
    status: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    scheduleTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    callCenter: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    createdBy: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    serviceOrg: {
      type: DataTypes.STRING(100),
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

export default remindersReportDetails;
