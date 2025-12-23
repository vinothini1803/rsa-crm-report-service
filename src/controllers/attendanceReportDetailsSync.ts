import { QueryTypes, Op } from "sequelize";
import { sequelize } from "../database/connection";
import Utils from "../lib/utils";
import { AttendanceReportDetails, ReportSyncTables } from "../database/models";

export namespace attendanceReportController {
  export const attendanceSync = async (req: any, res: any) => {
    try {
      //Get attendanceLog ids from sync table based on table name
      const reportSyncTableDetail: any = await Utils.getIdsToSync(
        "attendanceReportDetails"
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
          error: "No attendance log IDs found to sync",
        });
      }

      // Validate that all IDs are numbers to prevent SQL injection
      const invalidIds = reportSyncTableDetail.entityIds.filter((id: any) => isNaN(Number(id)));
      if (invalidIds.length > 0) {
        return res.status(200).json({
          success: false,
          error: `Invalid attendance log IDs found: ${invalidIds.join(", ")}`,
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

      const commaSeparatedAttendanceLogIds = reportSyncTableDetail.entityIds.join(",");
      const attendanceLogDetails: any = await sequelize.query(
        `SELECT 
            attendanceLog.id, 
            attendanceLog.shiftStartDateTime,
            attendanceLog.shiftEndDateTime,
            attendanceLog.actualShiftEndDateTime,
            attendanceLog.totalShiftDuration,
            technician.name as name,
            asp.code as aspCode,
            asp.workshopName as workshopName,
            rm.name as rmUserName,
            technician.lastLoginDateTime as lastLoginDateTime,
            technician.mobileNumber as mobileNumber,
            technician.code as employeeId,
            shift.name as attendanceStatus
          FROM \`rsa-crm-user\`.attendanceLogs attendanceLog
          LEFT JOIN \`rsa-crm-user\`.users technician ON attendanceLog.userId = technician.id
          LEFT JOIN \`rsa-crm-master\`.asps asp ON attendanceLog.aspId = asp.id
          LEFT JOIN \`rsa-crm-user\`.users rm ON asp.rmId = rm.id
          LEFT JOIN \`rsa-crm-master\`.shifts shift ON attendanceLog.shiftId = shift.id
          WHERE attendanceLog.id in (${commaSeparatedAttendanceLogIds})
          ORDER BY FIELD(attendanceLog.id, ${commaSeparatedAttendanceLogIds})`,
        { type: QueryTypes.SELECT }
      );

      if (attendanceLogDetails.length == 0) {
        return res.status(200).json({
          success: false,
          error: "No records found",
        });
      }

      await Promise.all(
        attendanceLogDetails.map(async (attendanceLogDetail: any) => {
          const transaction = await sequelize.transaction();
          try {
            if (attendanceLogDetail.attendanceStatus == "Weekly Off") {
              attendanceLogDetail.attendanceStatus = "Week Off";
            } else if(attendanceLogDetail.attendanceStatus == "Off-Shift") {
              attendanceLogDetail.attendanceStatus = "Off Shift";
            } else {
              attendanceLogDetail.attendanceStatus = "Present";
            }

            let attendanceExists: any = await AttendanceReportDetails.findOne({
              attributes:["id"],
              where: { 
                attendanceId: attendanceLogDetail.id 
              },
              transaction,
            });

            // Calculate shiftHours safely from totalShiftDuration (in seconds), handling null/undefined/0
            let shiftHours = null;
            if (attendanceLogDetail.totalShiftDuration && Number(attendanceLogDetail.totalShiftDuration) > 0) {
              shiftHours = Number(attendanceLogDetail.totalShiftDuration) / 3600;
            }

            const details = {
              attendanceId: attendanceLogDetail.id,
              employeeId: attendanceLogDetail.employeeId || null,
              name: attendanceLogDetail.name || null,
              attendanceStatus: attendanceLogDetail.attendanceStatus || null,
              shiftStartTime: attendanceLogDetail.shiftStartDateTime || null,
              shiftEndTime: attendanceLogDetail.actualShiftEndDateTime || null,
              shiftHours: shiftHours,
              punchInTime: null,
              punchOutTime: null,
              punchInAddress: null,
              punchOutAddress: null,
              loginStatus: null,
              lastLoginDate: attendanceLogDetail.lastLoginDateTime || null,
              deviceName: null,
              mechContactNumber: attendanceLogDetail.mobileNumber || null,
              ASPCode: attendanceLogDetail.aspCode || null,
              workShopName: attendanceLogDetail.workshopName || null,
              rmUserName: attendanceLogDetail.rmUserName || null
            };

            if (!attendanceExists) {
              await AttendanceReportDetails.create(details, 
                {
                  transaction
                }
              );
            } else {
              await AttendanceReportDetails.update(details,
                {
                  where: { 
                    id: attendanceExists.id 
                  },
                  transaction
                },
              );
            }

            const syncTableId = reportSyncTableDetail.reportSyncTableDetailsMap[attendanceLogDetail.id];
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
            const syncTableId = reportSyncTableDetail.reportSyncTableDetailsMap[attendanceLogDetail.id];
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
              console.error(`Sync table ID not found for attendanceLog.id: ${attendanceLogDetail.id}`, error);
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
  };
}

export default attendanceReportController;