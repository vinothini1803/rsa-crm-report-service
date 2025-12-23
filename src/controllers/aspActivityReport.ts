import { Request, Response } from "express";
import { AspActivityReportDetails, ReportSyncTables } from "../database/models";
import { Op, QueryTypes } from "sequelize";
import { sequelize } from "../database/connection";
import Utils from "../lib/utils";

export namespace aspActivityReportController {
  export async function sync(req: Request, res: Response) {
    try {
      //Get activityLog ids from sync table based on table name
      const reportSyncTableDetail: any = await Utils.getIdsToSync(
        "aspActivityReportDetails"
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

      // Validate that all IDs are numbers to prevent SQL injection
      const invalidIds = reportSyncTableDetail.entityIds.filter((id: any) => isNaN(Number(id)));
      if (invalidIds.length > 0) {
        return res.status(200).json({
          success: false,
          error: `Invalid activity log IDs found: ${invalidIds.join(", ")}`,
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
              activityLogs.id as activityLogId,
              activityLogs.aspActivityReportNewValue,
              activityLogs.typeId,
              activities.id as activityId,
              caseDetails.caseNumber,
              caseDetails.clientId,
              clients.name as clientName,
              caseDetails.agentId,
              agentUsers.name as agentName,
              caseDetails.callCenterId,
              callCenters.name as callCenterName,
              services.name as service,
              subServices.name as subService,
              asps.code as aspCode
          FROM \`rsa-crm-case-management\`.activityLogs
          LEFT JOIN \`rsa-crm-case-management\`.activities on activities.id = activityLogs.activityId
          LEFT JOIN \`rsa-crm-case-management\`.caseDetails on caseDetails.id = activities.caseDetailId
          LEFT JOIN \`rsa-crm-case-management\`.activityAspDetails on activityAspDetails.activityId = activities.id
          LEFT JOIN \`rsa-crm-master\`.asps ON asps.id = activityAspDetails.aspId
          LEFT JOIN \`rsa-crm-master\`.subServices on subServices.id = activityAspDetails.subServiceId
          LEFT JOIN \`rsa-crm-master\`.services on services.id = activityAspDetails.serviceId
          LEFT JOIN \`rsa-crm-master\`.clients on clients.id = caseDetails.clientId
          LEFT JOIN \`rsa-crm-user\`.users as agentUsers on agentUsers.id = caseDetails.agentId
          LEFT JOIN \`rsa-crm-master\`.callCenters on callCenters.id = caseDetails.callCenterId
          WHERE activityLogs.id in (${commaSeparatedActivityLogIds})
          ORDER BY FIELD(activityLogs.id, ${commaSeparatedActivityLogIds})`,
        { type: QueryTypes.SELECT }
      );

      if (activityLogDetails.length == 0) {
        return res.status(200).json({
          success: false,
          error: "No records found",
        });
      }

      for (const activityLogDetail of activityLogDetails) {
        const transaction = await sequelize.transaction();
          try {
            const details: any = {
              activityLogId: activityLogDetail.activityLogId,
              activityId: activityLogDetail.activityId || null,
              caseNumber: activityLogDetail.caseNumber || null,
              clientId: activityLogDetail.clientId || null,
              clientName: activityLogDetail.clientName || null,
              agentId: activityLogDetail.agentId || null,
              agentName: activityLogDetail.agentName || null,
              callCenterId: activityLogDetail.callCenterId || null,
              callCenterName: activityLogDetail.callCenterName || null,
              service: activityLogDetail.service || null,
              subService: activityLogDetail.subService || null,
              aspCode: activityLogDetail.aspCode || null,
              field: "ASPActivityStatus",
              newValue: activityLogDetail.aspActivityReportNewValue || null,
              userType: activityLogDetail.typeId == 241 ? "ASP" : "Agent",
              remarks: null,
            };

            const exists: any = await AspActivityReportDetails.findOne({
              attributes: ["id", "oldValue", "newValue"],
              where: {
                activityLogId: activityLogDetail.activityLogId,
              },
              transaction,
            });

            const lastUpdatedRecord: any = await AspActivityReportDetails.findOne({
              attributes: ["newValue"],
              where: {
                activityId: activityLogDetail.activityId,
              },
              order: [["id", "DESC"]],
              transaction,
            });
            details.oldValue = lastUpdatedRecord?.newValue || null;

            if (exists) {
              await AspActivityReportDetails.update(
                details,
                {
                  where: {
                    id: exists.id,
                  },
                  transaction,
                }
              );
            } else {
              await AspActivityReportDetails.create(
                details,
                {
                  transaction,
                }
              );
            }

            const syncTableId = reportSyncTableDetail.reportSyncTableDetailsMap[activityLogDetail.activityLogId];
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
            // Rollback the transaction first
            await transaction.rollback();
            
            // Start a new transaction for error logging
            const syncTableId = reportSyncTableDetail.reportSyncTableDetailsMap[activityLogDetail.activityLogId];
            if (syncTableId) {
              const errorTransaction = await sequelize.transaction();
              try {
                await ReportSyncTables.update(
                  {
                    isSynced: 0, // Reset to not synced
                    error: error.message || "Unknown error occurred",
                  },
                  {
                    where: {
                      id: syncTableId,
                    },
                    transaction: errorTransaction,
                  }
                );
                await errorTransaction.commit();
              } catch (updateError: any) {
                await errorTransaction.rollback();
                console.error("Failed to update error in ReportSyncTables:", updateError);
              }
            } else {
              console.error(`Sync table ID not found for activityLog.id: ${activityLogDetail.activityLogId}`, error);
            }
          }
      }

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

export default aspActivityReportController;

