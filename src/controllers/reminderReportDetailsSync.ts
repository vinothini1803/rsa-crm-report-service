import { QueryTypes, Op } from "sequelize";
import { sequelize } from "../database/connection";
import Utils from "../lib/utils";
import { ReminderReportDetails, ReportSyncTables } from "../database/models";

export const reminderSync = async (req: any, res: any) => {
  try {
    //Get reminder ids from sync table based on table name
    const reportSyncTableDetail: any = await Utils.getIdsToSync(
      "remindersReportDetails"
    );
    if (!reportSyncTableDetail.success) {
      return res.status(200).json({
        success: false,
        error: reportSyncTableDetail.error,
      });
    }

    // Validate that we have reminder IDs before proceeding
    if (!reportSyncTableDetail.entityIds || reportSyncTableDetail.entityIds.length === 0) {
      return res.status(200).json({
        success: false,
        error: "No reminder IDs found to sync",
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

    const commaSeparatedReminderIds = reportSyncTableDetail.entityIds.join(",");
    const reminders: any = await sequelize.query(
      `SELECT 
            r.id,
            r.subject,
            r.description,
            r.scheduleTime,
            s.name AS status,
            p.name AS priority,
            t.name AS type,
            cd.clientId,
            clients.name AS clientName,
            cd.agentId,
            agentUser.name AS agentName,
            cd.callCenterId,
            cc.name AS callCenterName,
            u.name AS owner,
            cd.caseNumber
        FROM \`rsa-crm-case-management\`.reminders r
        LEFT JOIN \`rsa-crm-master\`.configs s ON r.statusId = s.id
        LEFT JOIN \`rsa-crm-master\`.configs p ON r.priorityId = p.id
        LEFT JOIN \`rsa-crm-master\`.configs t ON r.typeId = t.id
        LEFT JOIN \`rsa-crm-case-management\`.caseDetails cd ON r.caseDetailId = cd.id
        LEFT JOIN \`rsa-crm-master\`.clients ON clients.id = cd.clientId
        LEFT JOIN \`rsa-crm-user\`.users as agentUser ON agentUser.id = cd.agentId
        LEFT JOIN \`rsa-crm-master\`.callCenters cc ON cd.callCenterId = cc.id
        LEFT JOIN \`rsa-crm-user\`.users u ON r.createdById = u.id
          WHERE r.id in (${commaSeparatedReminderIds})
          ORDER BY FIELD(r.id, ${commaSeparatedReminderIds})`,
      {
        type: QueryTypes.SELECT,
      }
    );

    await Promise.all(
      reminders.map(async (reminderDetail: any) => {
        const transaction = await sequelize.transaction();
        try {
          const details = {
            reminderId: reminderDetail.id,
            subject: reminderDetail.subject,
            description: reminderDetail.description,
            owner: reminderDetail.owner,
            priority: reminderDetail.priority,
            type: reminderDetail.type,
            relatedTo: "Case",
            relatedId: reminderDetail.caseNumber,
            clientId: reminderDetail.clientId || null,
            clientName: reminderDetail.clientName || null,
            agentId: reminderDetail.agentId || null,
            agentName: reminderDetail.agentName || null,
            callCenterId: reminderDetail.callCenterId || null,
            status: reminderDetail.status,
            scheduleTime: reminderDetail.scheduleTime,
            callCenter: reminderDetail.callCenterName || null,
            createdBy: reminderDetail.owner,
            serviceOrg: null
          }

          let reminderExists: any = await ReminderReportDetails.findOne({
            attributes: ["id"],
            where: {
              reminderId: reminderDetail.id
            },
            transaction
          });
          if (!reminderExists) {
            await ReminderReportDetails.create(details,
              {
                transaction
              }
            );
          } else {
            await ReminderReportDetails.update(details,
              {
                where: {
                  id: reminderExists.id
                },
                transaction
              }
            );
          }

          await ReportSyncTables.destroy({
            where: {
              id: reportSyncTableDetail.reportSyncTableDetailsMap[reminderDetail.id],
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
                  id: reportSyncTableDetail.reportSyncTableDetailsMap[reminderDetail.id],
                },
                transaction: errorTransaction,
              }
            );
            await errorTransaction.commit();
          } catch (updateError: any) {
            // If error update fails, rollback and log
            await errorTransaction.rollback();
            console.error(`Failed to update error for reminderId ${reminderDetail.id}:`, updateError.message);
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
