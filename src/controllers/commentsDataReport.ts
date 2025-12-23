import { Request, Response } from "express";
import { CommentsDataReportDetails, ReportSyncTables } from "../database/models";
import { Op, QueryTypes } from "sequelize";
import { sequelize } from "../database/connection";
import Utils from "../lib/utils";

export namespace commentsDataReportController {
  export async function sync(req: Request, res: Response) {
    try {
      //Get activityLog ids from sync table based on table name
      const reportSyncTableDetail: any = await Utils.getIdsToSync(
        "commentsDataReportDetails"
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
          error: "No activity log IDs found to sync",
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

      const commaSeparatedActivityLogIds = reportSyncTableDetail.entityIds.join(",");

      const activityLogDetails: any = await sequelize.query(
        `SELECT 
              activityLogs.id,
              activityLogs.caseDetailId,
              activityLogs.activityId,
              activityLogs.title,
              activityLogs.description,
              activityLogs.createdAt,
              users.name as createdByName,
              COALESCE(cd1.caseNumber, cd2.caseNumber) as caseNumber,
              COALESCE(cd1.clientId, cd2.clientId) as clientId,
              clients.name as clientName,
              COALESCE(cd1.agentId, cd2.agentId) as agentId,
              agentUser.name as agentName,
              COALESCE(cd1.callCenterId, cd2.callCenterId) as callCenterId,
              callCenters.name as callCenterName
          FROM \`rsa-crm-case-management\`.activityLogs
          LEFT JOIN \`rsa-crm-user\`.users on users.id = activityLogs.createdById
          LEFT JOIN \`rsa-crm-case-management\`.caseDetails cd1 on cd1.id = activityLogs.caseDetailId
          LEFT JOIN \`rsa-crm-case-management\`.activities on activities.id = activityLogs.activityId
          LEFT JOIN \`rsa-crm-case-management\`.caseDetails cd2 on cd2.id = activities.caseDetailId
          LEFT JOIN \`rsa-crm-master\`.clients on clients.id = COALESCE(cd1.clientId, cd2.clientId)
          LEFT JOIN \`rsa-crm-user\`.users as agentUser on agentUser.id = COALESCE(cd1.agentId, cd2.agentId)
          LEFT JOIN \`rsa-crm-master\`.callCenters on callCenters.id = COALESCE(cd1.callCenterId, cd2.callCenterId)
          WHERE activityLogs.id in (${commaSeparatedActivityLogIds})
          ORDER BY FIELD(activityLogs.id, ${commaSeparatedActivityLogIds})`,
        {
          type: QueryTypes.SELECT,
        }
      );

      if (activityLogDetails.length == 0) {
        return res.status(200).json({
          success: false,
          error: "No records found",
        });
      }

      await Promise.all(
        activityLogDetails.map(async (activityLogDetail: any) => {
          const transaction = await sequelize.transaction();
          try {
            const details = {
              activityLogId: activityLogDetail.id,
              caseId: activityLogDetail.caseNumber || null,
              clientId: activityLogDetail.clientId || null,
              clientName: activityLogDetail.clientName || null,
              agentId: activityLogDetail.agentId || null,
              agentName: activityLogDetail.agentName || null,
              callCenterId: activityLogDetail.callCenterId || null,
              callCenterName: activityLogDetail.callCenterName || null,
              subject: activityLogDetail.title,
              description: Utils.stripHtmlTags(activityLogDetail.description),
              fullName: activityLogDetail.createdByName,
              createdDate: activityLogDetail.createdAt,
            };

            const exists: any = await CommentsDataReportDetails.findOne({
              attributes: ["id"],
              where: {
                activityLogId: activityLogDetail.id,
              },
              transaction,
            });

            if (exists) {
              await CommentsDataReportDetails.update(
                details,
                {
                  where: {
                    id: exists.id,
                  },
                  transaction,
                }
              );
            } else {
              await CommentsDataReportDetails.create(
                details,
                {
                  transaction,
                }
              );
            }

            await ReportSyncTables.destroy({
              where: {
                id: reportSyncTableDetail.reportSyncTableDetailsMap[activityLogDetail.id],
              },
              transaction,
            });
            await transaction.commit();
          } catch (error: any) {
            // Rollback the failed transaction first
            await transaction.rollback();

            // Create a new transaction for error logging
            const errorTransaction = await sequelize.transaction();
            try {
              await ReportSyncTables.update(
                {
                  error: error.message,
                },
                {
                  where: {
                    id: reportSyncTableDetail.reportSyncTableDetailsMap[activityLogDetail.id],
                  },
                  transaction: errorTransaction,
                }
              );
              await errorTransaction.commit();
            } catch (updateError: any) {
              // If error update fails, rollback and log
              await errorTransaction.rollback();
              console.error(`Failed to update error for activityLogId ${activityLogDetail.id}:`, updateError.message);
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

export default commentsDataReportController;
