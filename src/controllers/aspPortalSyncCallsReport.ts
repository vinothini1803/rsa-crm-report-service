import { Request, Response } from "express";
import { AspPortalSyncCallsReportDetails, ReportSyncTables } from "../database/models";
import { QueryTypes, Op } from "sequelize";
import { sequelize } from "../database/connection";
import Utils from "../lib/utils";

export namespace aspPortalSyncCallsReportController {
  export async function sync(req: Request, res: Response) {
    try {
      //Get apiLog ids from sync table based on table name
      const reportSyncTableDetail: any = await Utils.getIdsToSync(
        "aspPortalSyncCallsReportDetails"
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
          error: "No API log IDs found to sync",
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

      const commaSeparatedApiLogIds = reportSyncTableDetail.entityIds.join(",");

      const apiLogDetails: any = await sequelize.query(
        `SELECT 
              apiLogs.id,
              apiLogs.typeId,
              apiLogs.entityNumber,
              apiLogs.request,
              apiLogs.response,
              apiLogs.createdAt
          FROM \`rsa-crm-case-management\`.apiLogs
          WHERE apiLogs.id in (${commaSeparatedApiLogIds})
          ORDER BY FIELD(apiLogs.id, ${commaSeparatedApiLogIds})`,
        {
          type: QueryTypes.SELECT,
        }
      );
      if (apiLogDetails.length == 0) {
        return res.status(200).json({
          success: false,
          error: "No records found",
        });
      }

      await Promise.all(
        apiLogDetails.map(async (apiLogDetail: any) => {
          const transaction = await sequelize.transaction();
          try {
            let caseNumber = null;
            let caseStatus = null;
            let activityNumber = null;
            let clientId = null;
            let clientName = null;
            let agentId = null;
            let agentName = null;
            let callCenterId = null;
            let callCenterName = null;

            if (apiLogDetail.typeId == 811) {
              //Case
              const [caseDetail]: any = await sequelize.query(
                `SELECT 
                      caseDetails.id,
                      caseDetails.caseNumber,
                      caseDetails.clientId,
                      clients.name as clientName,
                      caseDetails.agentId,
                      agentUser.name as agentName,
                      caseDetails.callCenterId,
                      callCenters.name as callCenterName,
                      caseStatuses.name as caseStatusName
                  FROM \`rsa-crm-case-management\`.caseDetails
                  LEFT JOIN \`rsa-crm-master\`.clients on clients.id = caseDetails.clientId
                  LEFT JOIN \`rsa-crm-user\`.users as agentUser on agentUser.id = caseDetails.agentId
                  LEFT JOIN \`rsa-crm-master\`.callCenters on callCenters.id = caseDetails.callCenterId
                  LEFT JOIN \`rsa-crm-master\`.caseStatuses on caseStatuses.id = caseDetails.statusId
                  WHERE caseDetails.caseNumber = "${apiLogDetail.entityNumber}"`,
                { type: QueryTypes.SELECT }
              );
              if (caseDetail) {
                caseNumber = caseDetail.caseNumber;
                caseStatus = caseDetail.caseStatusName;
                clientId = caseDetail.clientId || null;
                clientName = caseDetail.clientName || null;
                agentId = caseDetail.agentId || null;
                agentName = caseDetail.agentName || null;
                callCenterId = caseDetail.callCenterId || null;
                callCenterName = caseDetail.callCenterName || null;
              }
            } else if (apiLogDetail.typeId == 812) {
              //Activity
              const [activityDetail]: any = await sequelize.query(
                `SELECT 
                      activities.id,
                      activities.activityNumber,
                      caseDetails.caseNumber,
                      caseDetails.clientId,
                      clients.name as clientName,
                      caseDetails.agentId,
                      agentUser.name as agentName,
                      caseDetails.callCenterId,
                      callCenters.name as callCenterName,
                      caseStatuses.name as caseStatusName
                  FROM \`rsa-crm-case-management\`.activities
                  JOIN \`rsa-crm-case-management\`.caseDetails on caseDetails.id = activities.caseDetailId
                  LEFT JOIN \`rsa-crm-master\`.clients on clients.id = caseDetails.clientId
                  LEFT JOIN \`rsa-crm-user\`.users as agentUser on agentUser.id = caseDetails.agentId
                  LEFT JOIN \`rsa-crm-master\`.callCenters on callCenters.id = caseDetails.callCenterId
                  LEFT JOIN \`rsa-crm-master\`.caseStatuses on caseStatuses.id = caseDetails.statusId
                  WHERE activities.activityNumber = "${apiLogDetail.entityNumber}"`,
                { type: QueryTypes.SELECT }
              );
              if (activityDetail) {
                caseNumber = activityDetail.caseNumber;
                caseStatus = activityDetail.caseStatusName;
                activityNumber = activityDetail.activityNumber;
                clientId = activityDetail.clientId || null;
                clientName = activityDetail.clientName || null;
                agentId = activityDetail.agentId || null;
                agentName = activityDetail.agentName || null;
                callCenterId = activityDetail.callCenterId || null;
                callCenterName = activityDetail.callCenterName || null;
              }
            }

            const details = {
              apiLogId: apiLogDetail.id,
              createdDate: apiLogDetail.createdAt,
              caseId: caseNumber,
              clientId: clientId,
              clientName: clientName,
              agentId: agentId,
              agentName: agentName,
              callCenterId: callCenterId,
              callCenterName: callCenterName,
              caseStatus: caseStatus,
              activityId: activityNumber,
              request: apiLogDetail.request,
              response: apiLogDetail.response
            };

            const exists: any = await AspPortalSyncCallsReportDetails.findOne({
              attributes: ["id"],
              where: {
                apiLogId: apiLogDetail.id,
              },
              transaction,
            });

            if (exists) {
              await AspPortalSyncCallsReportDetails.update(
                details,
                {
                  where: {
                    id: exists.id,
                  },
                  transaction,
                }
              );
            } else {
              await AspPortalSyncCallsReportDetails.create(
                details,
                {
                  transaction,
                }
              );
            }

            await ReportSyncTables.destroy({
              where: {
                id: reportSyncTableDetail.reportSyncTableDetailsMap[apiLogDetail.id],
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
                    id: reportSyncTableDetail.reportSyncTableDetailsMap[apiLogDetail.id],
                  },
                  transaction: errorTransaction,
                }
              );
              await errorTransaction.commit();
            } catch (updateError: any) {
              // If error update fails, rollback and log
              await errorTransaction.rollback();
              console.error(`Failed to update error for apiLogId ${apiLogDetail.id}:`, updateError.message);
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

export default aspPortalSyncCallsReportController;
