import { Request, Response } from "express";
import { CustomerFeedbackReportDetails, ReportSyncTables } from "../database/models";
import { Op, QueryTypes } from "sequelize";
import { sequelize, caseSequelize, masterSequelize } from "../database/connection";
import Utils from "../lib/utils";

export namespace customerFeedbackReportController {
  export async function sync(req: Request, res: Response) {
    try {
      //Get caseFeedback ids from sync table based on table name
      const reportSyncTableDetail: any = await Utils.getIdsToSync(
        "customerFeedbackReportDetails"
      );
      if (!reportSyncTableDetail.success) {
        return res.status(200).json({
          success: false,
          error: reportSyncTableDetail.error,
        });
      }

      // Validate that we have entity IDs before proceeding
      if (!reportSyncTableDetail.entityIds || reportSyncTableDetail.entityIds.length === 0) {
        return res.status(200).json({
          success: false,
          error: "No case feedback IDs found to sync",
        });
      }

      // Validate that all IDs are numbers to prevent SQL injection
      const invalidIds = reportSyncTableDetail.entityIds.filter((id: any) => isNaN(Number(id)));
      if (invalidIds.length > 0) {
        return res.status(200).json({
          success: false,
          error: `Invalid case feedback IDs found: ${invalidIds.join(", ")}`,
        });
      }

      await ReportSyncTables.update(
        {
          isSynced: 1, // SYNC RUNNING
        },
        {
          where: {
            id: {
              [Op.in]: reportSyncTableDetail.reportSyncTableIds,
            },
          },
        }
      );

      const commaSeparatedCaseFeedbackIds = reportSyncTableDetail.entityIds.join(",");

      const feedbackDetails: any = await caseSequelize.query(
        `SELECT 
              cf.id as caseFeedbackId,
              cf.caseDetailId,
              cf.languageId,
              cf.callStatusId,
              cf.customerFeedback,
              cf.notConnectedReason,
              cf.comments,
              cf.createdAt as feedbackCreatedDate,
              cf.createdById,
              cd.caseNumber,
              cd.clientId,
              cd.agentId,
              cd.callCenterId,
              cd.createdAt as caseCreatedDate,
              cd.registrationNumber as vehicleNumber,
              cd.rmId,
              ci.customerContactName as customerName,
              ci.customerMobileNumber as mobileNumber,
              ci.voiceOfCustomer,
              ci.breakdownAreaId,
              languages.name as languageName,
              callStatusConfig.name as callStatusName,
              clients.name as clientName,
              agentUser.name as agentName,
              callCenters.name as callCenterName,
              createdByUser.name as createdByName,
              rmUser.name as rmName,
              cities.name as city,
              states.name as state
          FROM \`rsa-crm-case-management\`.caseFeedbacks cf
          LEFT JOIN \`rsa-crm-case-management\`.caseDetails cd on cd.id = cf.caseDetailId
          LEFT JOIN \`rsa-crm-case-management\`.caseInformations ci on ci.caseDetailId = cd.id
          LEFT JOIN \`rsa-crm-master\`.languages on languages.id = cf.languageId
          LEFT JOIN \`rsa-crm-master\`.configs callStatusConfig on callStatusConfig.id = cf.callStatusId
          LEFT JOIN \`rsa-crm-master\`.clients on clients.id = cd.clientId
          LEFT JOIN \`rsa-crm-user\`.users as agentUser on agentUser.id = cd.agentId
          LEFT JOIN \`rsa-crm-master\`.callCenters on callCenters.id = cd.callCenterId
          LEFT JOIN \`rsa-crm-user\`.users as createdByUser on createdByUser.id = cf.createdById
          LEFT JOIN \`rsa-crm-user\`.users as rmUser on rmUser.id = cd.rmId
          LEFT JOIN \`rsa-crm-master\`.cities on cities.id = ci.breakdownAreaId
          LEFT JOIN \`rsa-crm-master\`.states on states.id = cities.stateId
          WHERE cf.id in (${commaSeparatedCaseFeedbackIds})
          ORDER BY FIELD(cf.id, ${commaSeparatedCaseFeedbackIds})`,
        {
          type: QueryTypes.SELECT,
        }
      );

      if (feedbackDetails.length == 0) {
        return res.status(200).json({
          success: false,
          error: "No records found",
        });
      }

      await Promise.all(
        feedbackDetails.map(async (feedbackDetail: any) => {
          const transaction = await sequelize.transaction();
          try {

            // Fetch all answers for this feedback
            const answers: any = await caseSequelize.query(
              `SELECT 
                    feedbackQuestionId,
                    answerText
                FROM \`rsa-crm-case-management\`.caseFeedbackAnswers
                WHERE caseFeedbackId = ${feedbackDetail.caseFeedbackId}
                  AND deletedAt IS NULL`,
              {
                type: QueryTypes.SELECT,
              }
            );

            // Fetch question details from master service and combine with answers
            const answersWithQuestions: any[] = [];
            for (const answer of answers) {
              if (answer.feedbackQuestionId) {
                const questionResult: any = await masterSequelize.query(
                  `SELECT 
                    fq.id, 
                    fq.question, 
                    fq.sequence,
                    fq.reportColumn,
                    at.fieldType
                  FROM feedbackQuestions fq
                  LEFT JOIN answerTypes at ON at.id = fq.answerTypeId
                  WHERE fq.id = ${answer.feedbackQuestionId} 
                    AND fq.deletedAt IS NULL 
                  LIMIT 1`,
                  { type: QueryTypes.SELECT }
                );
                if (questionResult && questionResult.length > 0) {
                  const fieldType = questionResult[0].fieldType || "";
                  const formattedAnswer = formatAnswerText(answer.answerText, fieldType);

                  answersWithQuestions.push({
                    feedbackQuestionId: answer.feedbackQuestionId,
                    answerText: formattedAnswer,
                    sequence: questionResult[0].sequence || 0,
                    question: questionResult[0].question || "",
                    reportColumn: questionResult[0].reportColumn || null,
                  });
                }
              }
            }

            // Sort by sequence
            answersWithQuestions.sort((a, b) => (a.sequence || 0) - (b.sequence || 0));

            // Map answers to question columns based on reportColumn
            const questionColumns: any = {
              // Satisfied (Other clients)
              howWouldYouRateTheOverallServiceProvidedToYou: null,
              wasTheCallCenterAgentHelpfulInCoordinatingTheService: null,
              didTheTechnicianOrTowingDriverArriveOnTimeAtYourBdLocation: null,
              howWasTheBehaviorOfTheTechnicianOrTowingDriverTowardsYou: null,
              wouldYouRecommendOurRsaServiceToYourFriendsOrRelatives: null,
              // Not Satisfied (Other clients)
              issuesWith: null,
              bifurcationOfIssueSeverity: null,
              reasonForNotSatisfied: null,
              // Tata client (Satisfied)
              areYouSatisfiedWithTheRsaService: null,
              wouldYouRecommendOurRsaServiceToYourFriendsAndFamily: null,
              // Not Answered
              reasonsForNotConnecting: null,
            };

            // Map answers to columns using reportColumn
            answersWithQuestions.forEach((answer: any) => {
              const reportColumn = answer.reportColumn;
              const answerText = answer.answerText || ""; // Already formatted by formatAnswerText

              if (reportColumn && questionColumns.hasOwnProperty(reportColumn)) {
                questionColumns[reportColumn] = answerText;
              }
            });

            const details = {
              caseFeedbackId: feedbackDetail.caseFeedbackId,
              caseDetailId: feedbackDetail.caseDetailId,
              caseNumber: feedbackDetail.caseNumber,
              caseCreatedDate: feedbackDetail.caseCreatedDate,
              feedbackCreatedDate: feedbackDetail.feedbackCreatedDate,
              clientId: feedbackDetail.clientId,
              clientName: feedbackDetail.clientName,
              agentId: feedbackDetail.agentId,
              agentName: feedbackDetail.agentName,
              callCenterId: feedbackDetail.callCenterId,
              callCenterName: feedbackDetail.callCenterName,
              rmName: feedbackDetail.rmName,
              customerName: feedbackDetail.customerName,
              mobileNumber: feedbackDetail.mobileNumber,
              vehicleNumber: feedbackDetail.vehicleNumber,
              state: feedbackDetail.state,
              city: feedbackDetail.city,
              customerVoice: feedbackDetail.voiceOfCustomer,
              languageId: feedbackDetail.languageId,
              languageName: feedbackDetail.languageName,
              callStatusId: feedbackDetail.callStatusId,
              callStatusName: feedbackDetail.callStatusName,
              customerFeedback: feedbackDetail.customerFeedback,
              notConnectedReason: feedbackDetail.notConnectedReason,
              comments: feedbackDetail.comments,
              createdByName: feedbackDetail.createdByName,
              ...questionColumns,
            };

            const exists: any = await CustomerFeedbackReportDetails.findOne({
              attributes: ["id"],
              where: {
                caseFeedbackId: feedbackDetail.caseFeedbackId,
              },
              transaction,
            });

            if (exists) {
              await CustomerFeedbackReportDetails.update(
                details,
                {
                  where: {
                    id: exists.id,
                  },
                  transaction,
                }
              );
            } else {
              await CustomerFeedbackReportDetails.create(
                details,
                {
                  transaction,
                }
              );
            }

            const syncTableId = reportSyncTableDetail.reportSyncTableDetailsMap[feedbackDetail.caseFeedbackId];
            if (syncTableId) {
              await ReportSyncTables.destroy({
                where: {
                  id: syncTableId,
                },
                transaction,
              });
            }
            await transaction.commit();
          } catch (error: any) {
            // Rollback the failed transaction first
            await transaction.rollback();

            // Create a new transaction for error logging
            const errorSyncTableId = reportSyncTableDetail.reportSyncTableDetailsMap[feedbackDetail.caseFeedbackId];
            if (errorSyncTableId) {
              const errorTransaction = await sequelize.transaction();
              try {
                await ReportSyncTables.update(
                  {
                    error: error.message,
                  },
                  {
                    where: {
                      id: errorSyncTableId,
                    },
                    transaction: errorTransaction,
                  }
                );
                await errorTransaction.commit();
              } catch (updateError: any) {
                // If error update fails, rollback and log
                await errorTransaction.rollback();
                console.error(`Failed to update error for caseFeedbackId ${feedbackDetail.caseFeedbackId}:`, updateError.message);
              }
            }
          }
        })
      );

      return res.status(200).json({
        success: true,
        message: "Sync processed successfully",
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }
}

// Helper function to format answer text based on field type
function formatAnswerText(answerText: string, fieldType: string): string {
  try {
    if (!answerText) {
      return "";
    }

    // For option_conditional type, parse JSON and format as "option" (text)
    if (fieldType === "option_conditional") {
      try {
        const answerObj = typeof answerText === 'string' ? JSON.parse(answerText) : answerText;

        if (answerObj.option) {
          // Format as: "option" (text) if text exists, otherwise just "option"
          if (answerObj.text && answerObj.text.trim()) {
            return `${answerObj.option} (${answerObj.text})`;
          } else {
            return answerObj.option;
          }
        }
        // If it's not the expected format, return as string
        return String(answerText);
      } catch (e) {
        // If JSON parsing fails, return as string
        return String(answerText);
      }
    }

    // For other types (rating, option, text, option_text), return as string
    return String(answerText);
  } catch (e) {
    return String(answerText);
  }
}

export default customerFeedbackReportController;

