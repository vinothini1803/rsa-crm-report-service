import { Request, Response } from "express";
import { LoginLogoutReportDetails, ReportSyncTables } from "../database/models";
import { QueryTypes } from "sequelize";
import { sequelize } from "../database/connection";
import Utils from "../lib/utils";
import { Op } from "sequelize";

export namespace loginLogoutReportController {
  export async function sync(req: Request, res: Response) {
    try {
      //Get userLog ids from sync table based on table name
      const reportSyncTableDetail: any = await Utils.getIdsToSync(
        "loginLogoutReportDetails"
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
          error: "No user log IDs found to sync",
        });
      }

      // Validate that all IDs are numbers to prevent SQL injection
      const invalidIds = reportSyncTableDetail.entityIds.filter((id: any) => isNaN(Number(id)));
      if (invalidIds.length > 0) {
        return res.status(200).json({
          success: false,
          error: `Invalid user log IDs found: ${invalidIds.join(", ")}`,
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

      const commaSeparatedUserLogIds = reportSyncTableDetail.entityIds.join(",");

      const userLogDetails: any = await sequelize.query(
        `SELECT 
            userLogs.id,
            userLogs.loginDateTime,
            userLogs.logoutDateTime,
            users.name as userName,
            callCenters.name as callCenterName,
            roles.displayName as role
          FROM \`rsa-crm-user\`.userLogs
          LEFT JOIN \`rsa-crm-user\`.users on users.id = userLogs.userId
          LEFT JOIN \`rsa-crm-user\`.roles on roles.id = users.roleId
          LEFT JOIN \`rsa-crm-master\`.callCenters on callCenters.id = userLogs.callCenterId
          WHERE userLogs.id in (${commaSeparatedUserLogIds})
          ORDER BY FIELD(userLogs.id, ${commaSeparatedUserLogIds})`,
        { type: QueryTypes.SELECT }
      );

      if (userLogDetails.length == 0) {
        return res.status(200).json({
          success: false,
          error: "No records found",
        });
      }

      await Promise.all(
        userLogDetails.map(async (userLogDetail: any) => {
          const transaction = await sequelize.transaction();
          try {
            const exists: any = await LoginLogoutReportDetails.findOne({
              attributes: ["id"],
              where: {
                userLogId: userLogDetail.id,
              },
              transaction,
            });
            if (exists) {
              await LoginLogoutReportDetails.update(
                {
                  logoutDate: userLogDetail.logoutDateTime || null,
                  role: userLogDetail.role || null,
                },
                {
                  where: {
                    id: exists.id,
                  },
                  transaction,
                }
              );
            } else {
              await LoginLogoutReportDetails.create(
                {
                  userLogId: userLogDetail.id,
                  fullName: userLogDetail.userName || null,
                  loginDate: userLogDetail.loginDateTime || null,
                  logoutDate: userLogDetail.logoutDateTime || null,
                  callCenterName: userLogDetail.callCenterName || null,
                  role: userLogDetail.role || null,
                },
                {
                  transaction,
                }
              );
            }

            const syncTableId = reportSyncTableDetail.reportSyncTableDetailsMap[userLogDetail.id];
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
            const syncTableId = reportSyncTableDetail.reportSyncTableDetailsMap[userLogDetail.id];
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
              console.error(`Sync table ID not found for userLog.id: ${userLogDetail.id}`, error);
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

export default loginLogoutReportController;
