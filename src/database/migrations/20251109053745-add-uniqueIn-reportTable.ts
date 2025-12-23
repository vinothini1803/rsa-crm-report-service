import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  async up(queryInterface: QueryInterface, Sequelize: typeof DataTypes) {
    await queryInterface.addConstraint("aspPortalSyncCallsReportDetails", {
      fields: ["apiLogId"],
      type: "unique",
      name: "aspPortalSyncCallsReport_unique",
    });

    await queryInterface.addConstraint("aspRejectionReportDetails", {
      fields: ["activityId"],
      type: "unique",
      name: "aspRejectionReport_unique",
    });

    await queryInterface.addConstraint("attendanceReportDetails", {
      fields: ["attendanceId"],
      type: "unique",
      name: "attendanceReport_unique",
    });

    await queryInterface.addConstraint("autoAllocatedAspReportDetails", {
      fields: ["activityId"],
      type: "unique",
      name: "autoAllocatedAspReport_unique",
    });
    
    await queryInterface.addConstraint("commentsDataReportDetails", {
      fields: ["activityLogId"],
      type: "unique",
      name: "commentsDataReport_unique",
    });

    await queryInterface.addConstraint("loginLogoutReportDetails", {
      fields: ["userLogId"],
      type: "unique",
      name: "loginLogoutReport_unique",
    });

    await queryInterface.addConstraint("mechanicStatusReportDetails", {
      fields: ["userLogId"],
      type: "unique",
      name: "mechanicStatusReport_unique",
    });

    await queryInterface.addConstraint("remindersReportDetails", {
      fields: ["reminderId"],
      type: "unique",
      name: "remindersReport_unique",
    });
  },

  async down(queryInterface: QueryInterface, Sequelize: typeof DataTypes) {
    await queryInterface.removeConstraint(
      "aspPortalSyncCallsReportDetails",
      "aspPortalSyncCallsReport_unique"
    );

    await queryInterface.removeConstraint(
      "aspRejectionReportDetails",
      "aspRejectionReport_unique"
    );

    await queryInterface.removeConstraint(
      "attendanceReportDetails",
      "attendanceReport_unique"
    );

    await queryInterface.removeConstraint(
      "autoAllocatedAspReportDetails",
      "autoAllocatedAspReport_unique"
    );

    await queryInterface.removeConstraint(
      "commentsDataReportDetails",
      "commentsDataReport_unique"
    );

    await queryInterface.removeConstraint(
      "loginLogoutReportDetails",
      "loginLogoutReport_unique"
    );

    await queryInterface.removeConstraint(
      "mechanicStatusReportDetails",
      "mechanicStatusReport_unique"
    );

    await queryInterface.removeConstraint(
      "remindersReportDetails",
      "remindersReport_unique"
    );
  },
};
