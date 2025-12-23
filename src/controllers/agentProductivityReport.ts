import { Request, Response } from "express";
import {
  AgentProductivityReportDetails,
  ReportSyncTables,
} from "../database/models";
import { Op, QueryTypes } from "sequelize";
import { sequelize } from "../database/connection";
import moment from "moment-timezone";
import Utils from "../lib/utils";

export namespace agentProductivityReportController {
  export async function sync(req: Request, res: Response) {
    try {

      const reportSyncTableDetail: any = await Utils.getIdsToSync(
        "agentProductivityReportDetails"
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
          error: "No log IDs found to sync",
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

      const commaSeparatedLogIds = reportSyncTableDetail.entityIds.join(",");

      const agentProductivityLogDetails: any = await sequelize.query(
        `SELECT 
            agentProductivityLogs.id,
            agentProductivityLogs.agentId,
            agentProductivityLogs.date,
            agentProductivityLogs.loginDatetime,
            agentProductivityLogs.activeTime,
            agentProductivityLogs.idleTime,
            agentProductivityLogs.currentWorkingStatus,
            agentProductivityLogs.assigned,
            agentProductivityLogs.notPicked,
            agentProductivityLogs.picked,
            agentProductivityLogs.inprogress,
            agentProductivityLogs.cancelled,
            agentProductivityLogs.completed,
            agentProductivityLogs.lastCaseAllocatedDateTime,
            users.name as agentName,
            users.callCenterId,
            callCenters.name as callCenterName
          FROM \`rsa-crm-case-management\`.agentProductivityLogs
            LEFT JOIN \`rsa-crm-user\`.users on users.id = agentProductivityLogs.agentId
            LEFT JOIN \`rsa-crm-master\`.callCenters on callCenters.id = users.callCenterId
          WHERE agentProductivityLogs.id in (${commaSeparatedLogIds}) 
          ORDER BY FIELD(agentProductivityLogs.id, ${commaSeparatedLogIds})`,
        { type: QueryTypes.SELECT }
      );

      if (agentProductivityLogDetails.length == 0) {
        return res.status(200).json({
          success: false,
          error: "No records found",
        });
      }

      await Promise.all(
        agentProductivityLogDetails.map(async (logDetail: any) => {
          const transaction = await sequelize.transaction();
          try {
            const agentProductivityReportDetails = {
              agentProductivityLogId: logDetail.id,
              agentId: logDetail.agentId,
              agentName: logDetail.agentName,
              callCenterId: logDetail.callCenterId,
              callCenterName: logDetail.callCenterName,
              date: logDetail.date,
              loginDatetime: logDetail.loginDatetime,
              activeTime: logDetail.activeTime,
              idleTime: logDetail.idleTime,
              currentWorkingStatus: logDetail.currentWorkingStatus,
              assigned: logDetail.assigned,
              notPicked: logDetail.notPicked,
              picked: logDetail.picked,
              inprogress: logDetail.inprogress,
              cancelled: logDetail.cancelled,
              completed: logDetail.completed,
              lastCaseAllocatedDateTime: logDetail.lastCaseAllocatedDateTime,
            };

            const recordExists = await AgentProductivityReportDetails.findOne({
              attributes: ["id"],
              where: {
                agentProductivityLogId: logDetail.id,
              },
              transaction,
            });

            if (recordExists) {
              await AgentProductivityReportDetails.update(
                agentProductivityReportDetails,
                {
                  where: {
                    agentProductivityLogId: logDetail.id,
                  },
                  transaction,
                }
              );
            } else {
              await AgentProductivityReportDetails.create(
                agentProductivityReportDetails,
                {
                  transaction,
                }
              );
            }

            await ReportSyncTables.destroy({
              where: {
                id: reportSyncTableDetail.reportSyncTableDetailsMap[logDetail.id],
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
                    id: reportSyncTableDetail.reportSyncTableDetailsMap[logDetail.id],
                  },
                  transaction: errorTransaction,
                }
              );
              await errorTransaction.commit();
            } catch (updateError: any) {
              // If error update fails, rollback and log
              await errorTransaction.rollback();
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

export default agentProductivityReportController;

