import { Request, Response } from "express";
import { MechanicStatusReportDetails, ReportSyncTables } from "../database/models";
import { QueryTypes, Op } from "sequelize";
import { sequelize } from "../database/connection";
import Utils from "../lib/utils";

export namespace mechanicStatusReportController {
  export async function sync(req: Request, res: Response) {
    try {
      //Get activityLog ids from sync table based on table name
      const reportSyncTableDetail: any = await Utils.getIdsToSync(
        "mechanicStatusReportDetails"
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
            userLogs.createdAt,
            aspMechanics.code as mechanicCode,
            aspMechanics.name as mechanicName,
            asps.code as aspCode,
            aspTypes.name as aspTypeName,
            aspMechanicCityRmUsers.name as aspMechanicCityRmName
        FROM \`rsa-crm-user\`.userLogs
            LEFT JOIN \`rsa-crm-user\`.users on users.id = userLogs.userId
            LEFT JOIN \`rsa-crm-master\`.aspMechanics on aspMechanics.id = users.entityId
            LEFT JOIN \`rsa-crm-master\`.configs as aspTypes on aspTypes.id = aspMechanics.aspTypeId
            LEFT JOIN \`rsa-crm-master\`.asps on asps.id = aspMechanics.aspId
            LEFT JOIN \`rsa-crm-master\`.cities as aspMechanicCities on aspMechanicCities.id = aspMechanics.cityId
            LEFT JOIN \`rsa-crm-user\`.users as aspMechanicCityRmUsers on aspMechanicCityRmUsers.id = aspMechanicCities.rmId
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
            const details: any = {
              createdDate: userLogDetail.createdAt || null,
              userLogId: userLogDetail.id,
              aspCode: userLogDetail.aspCode || null,
              mechanicName: userLogDetail.mechanicName || null,
              mechanicCode: userLogDetail.mechanicCode || null,
              type: userLogDetail.aspTypeName || null,
              loginTime: userLogDetail.loginDateTime || null,
              status: null,
              activityTime: null,
              awayTime: null,
              rmName: userLogDetail.aspMechanicCityRmName || null,
            };

            const exists: any = await MechanicStatusReportDetails.findOne({
              attributes: ["id"],
              where: {
                userLogId: userLogDetail.id,
              },
              transaction
            });
            if (exists) {
              await MechanicStatusReportDetails.update(details, {
                where: {
                  id: exists.id,
                },
                transaction,
              });
            } else {
              await MechanicStatusReportDetails.create(details,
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

export default mechanicStatusReportController;
