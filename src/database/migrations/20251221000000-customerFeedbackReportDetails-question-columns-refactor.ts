import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    // Drop old question columns
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `question1`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `question2`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `question3`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `question4`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `question5`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `question6`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `question7`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `question8`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `question9`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `question10`;"
    );

    // Add new question column - Not Answered
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `reasonsForNotConnecting` VARCHAR(255) NULL DEFAULT NULL AFTER `comments`;"
    );

    // Add new question columns - Satisfied (Other clients)
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `howWouldYouRateTheOverallServiceProvidedToYou` VARCHAR(10) NULL DEFAULT NULL AFTER `reasonsForNotConnecting`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `wasTheCallCenterAgentHelpfulInCoordinatingTheService` VARCHAR(10) NULL DEFAULT NULL AFTER `howWouldYouRateTheOverallServiceProvidedToYou`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `didTheTechnicianOrTowingDriverArriveOnTimeAtYourBdLocation` TEXT NULL DEFAULT NULL AFTER `wasTheCallCenterAgentHelpfulInCoordinatingTheService`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `howWasTheBehaviorOfTheTechnicianOrTowingDriverTowardsYou` VARCHAR(10) NULL DEFAULT NULL AFTER `didTheTechnicianOrTowingDriverArriveOnTimeAtYourBdLocation`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `wouldYouRecommendOurRsaServiceToYourFriendsOrRelatives` TEXT NULL DEFAULT NULL AFTER `howWasTheBehaviorOfTheTechnicianOrTowingDriverTowardsYou`;"
    );

     // Add new question columns - Tata client (Satisfied)
     await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `areYouSatisfiedWithTheRsaService` TEXT NULL DEFAULT NULL AFTER `wouldYouRecommendOurRsaServiceToYourFriendsOrRelatives`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `wouldYouRecommendOurRsaServiceToYourFriendsAndFamily` TEXT NULL DEFAULT NULL AFTER `areYouSatisfiedWithTheRsaService`;"
    );

    // Add new question columns - Not Satisfied (Other clients)
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `issuesWith` VARCHAR(255) NULL DEFAULT NULL AFTER `wouldYouRecommendOurRsaServiceToYourFriendsAndFamily`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `bifurcationOfIssueSeverity` VARCHAR(255) NULL DEFAULT NULL AFTER `issuesWith`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `reasonForNotSatisfied` VARCHAR(255) NULL DEFAULT NULL AFTER `bifurcationOfIssueSeverity`;"
    );
  },

  down: async (queryInterface: QueryInterface) => {
    // Restore old question columns
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `question1` TEXT NULL DEFAULT NULL AFTER `comments`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `question2` TEXT NULL DEFAULT NULL AFTER `question1`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `question3` TEXT NULL DEFAULT NULL AFTER `question2`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `question4` TEXT NULL DEFAULT NULL AFTER `question3`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `question5` TEXT NULL DEFAULT NULL AFTER `question4`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `question6` TEXT NULL DEFAULT NULL AFTER `question5`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `question7` TEXT NULL DEFAULT NULL AFTER `question6`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `question8` TEXT NULL DEFAULT NULL AFTER `question7`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `question9` TEXT NULL DEFAULT NULL AFTER `question8`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `question10` TEXT NULL DEFAULT NULL AFTER `question9`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `reasonsForNotConnecting`;"
    );

    // Remove new question columns
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `howWouldYouRateTheOverallServiceProvidedToYou`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `wasTheCallCenterAgentHelpfulInCoordinatingTheService`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `didTheTechnicianOrTowingDriverArriveOnTimeAtYourBdLocation`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `howWasTheBehaviorOfTheTechnicianOrTowingDriverTowardsYou`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `wouldYouRecommendOurRsaServiceToYourFriendsOrRelatives`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `areYouSatisfiedWithTheRsaService`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `wouldYouRecommendOurRsaServiceToYourFriendsAndFamily`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `issuesWith`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `bifurcationOfIssueSeverity`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `reasonForNotSatisfied`;"
    );
  },
};

