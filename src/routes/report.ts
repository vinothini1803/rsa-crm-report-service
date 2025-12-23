import { Router } from "express";
import reportController from "../controllers/report";
import seederController from "../controllers/seeder";
import { reminderSync } from "../controllers/reminderReportDetailsSync";
import mobileAppUserPageReportController from "../controllers/mobileAppUserPageReport";
import autoAllocatedAspReportController from "../controllers/autoAllocatedAspReport";
import aspRejectionReportController from "../controllers/aspRejectionReport";
import aspPortalSyncCallsReportController from "../controllers/aspPortalSyncCallsReport";
import commentsDataReportController from "../controllers/commentsDataReport";
import loginLogoutReportController from "../controllers/loginLogoutReport";
import mechanicStatusReportController from "../controllers/mechanicStatusReport";
import mobileAppUsageReportController from "../controllers/mobileAppUsageReport";
import attendanceReportController from "../controllers/attendanceReportDetailsSync";
import aspActivityReportController from "../controllers/aspActivityReport";
import customerFeedbackReportController from "../controllers/customerFeedbackReport";
import agentProductivityReportController from "../controllers/agentProductivityReport";
import financialReportController from "../controllers/financialReport";
import activityReportController from "../controllers/activityReport";
import caseReportController from "../controllers/caseReport";
import clientReportWithMobileNumberController from "../controllers/clientReportWithMobileNumber";
import clientReportController from "../controllers/clientReport";
import exceptionReportController from "../controllers/exceptionReport";
import serviceSummaryReportController from "../controllers/serviceSummaryReport";
import ownPatrolContributionReportController from "../controllers/ownPatrolContributionReport";

const router = Router();

router.post("/getReportList", reportController.getReportList);
router.post("/getReportColumns", reportController.getReportColumns);
router.post("/reportExport", reportController.reportExport);
router.post(
  "/createReportSyncTableRecord",
  reportController.createReportSyncTableRecord
);

//SEEDER FUNCTIONS
router.get("/seeder/reports", seederController.reports);
router.get("/seeder/reportColumns", seederController.reportColumns);
router.get("/seeder/reportQueryBuilder", seederController.reportQueryBuilder);

//SYNC FUNCTIONS
router.post("/aspRejectionReportSync", aspRejectionReportController.sync);
router.post(
  "/autoAllocatedAspReportSync",
  autoAllocatedAspReportController.sync
);
router.post(
  "/crmMobileAppUserPageReportSync",
  mobileAppUserPageReportController.sync
);
router.post("/reminderReportSync", reminderSync);
router.post(
  "/aspPortalSyncCallsReportSync",
  aspPortalSyncCallsReportController.sync
);
router.post("/interactionReportSync", commentsDataReportController.sync);
router.post("/loginLogoutReportSync", loginLogoutReportController.sync);
router.post(
  "/mechanicStatusReportSync",
  mechanicStatusReportController.sync
);

router.post("/mobileAppUsageReport/sync", mobileAppUsageReportController.sync);

router.post(
  "/vdm/mobileAppUsageReport/download",
  mobileAppUsageReportController.download
);

router.post("/attendanceReportSync", attendanceReportController.attendanceSync);
router.post("/aspActivityReportSync", aspActivityReportController.sync);
router.post("/customerFeedbackReportSync", customerFeedbackReportController.sync);
router.post("/agentProductivityReportSync", agentProductivityReportController.sync);
router.post("/financialReport/sync", financialReportController.sync);
router.post("/activityReport/sync", activityReportController.sync);
router.post("/caseReport/sync", caseReportController.sync);
router.post("/clientReportWithMobileNumber/sync", clientReportWithMobileNumberController.sync);
router.post("/clientReport/sync", clientReportController.sync);
router.post("/exceptionReport/sync", exceptionReportController.sync);
router.post("/ownPatrolContributionReport/getData", ownPatrolContributionReportController.getReportData);
router.get("/ownPatrolContributionReport/filterDetails", ownPatrolContributionReportController.getFilterDetails);
router.post("/ownPatrolContributionReport/export", ownPatrolContributionReportController.exportReport);

router.post("/serviceSummaryReport/getOverall", serviceSummaryReportController.getServiceSummaryReport);
router.get("/serviceSummaryReport/filterDetails", serviceSummaryReportController.getServiceSummaryFilterDetails);
router.post("/serviceSummaryReport/export", serviceSummaryReportController.exportServiceSummaryReport);

export default router;
