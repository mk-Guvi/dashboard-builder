import { ReportListEntityT } from "./useHomeState";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ReportActionsMenu } from "./ReportActionsMenu";

type ReportItemCardPropsT = {
  report: ReportListEntityT;
  onOpenEditReportModal: (report: ReportListEntityT) => void;
  onOpenDeleteReportModal: (report: ReportListEntityT) => void;
};
const ReportItemCard = ({
  report,
  onOpenEditReportModal,
  onOpenDeleteReportModal,
}: ReportItemCardPropsT) => {
  return (
    <div
      className="h-48 w-full sm:w-80 rounded-md flex-col flex gap-3 p-4 bg-background border drop-shadow-lg"
      key={report.reportUrl}
    >
      <div className="inline-flex  w-full flex-1 justify-between  items-start gap-3">
        <div className="flex w-[88%] flex-col gap-2">
          <h1 className="font-medium text-xl truncate">{report?.reportName}</h1>
          <h1 className="font-normal text-xs overflow-clip w-full  break-all text-secondary">
            {window.origin}/{report?.reportUrl}
          </h1>
        </div>
        <ReportActionsMenu
          reportName={report.reportName}
          onEdit={() => onOpenEditReportModal(report)}
          onDelete={() => onOpenDeleteReportModal(report)}
        />
      </div>
      <div className="flex mt-auto items-center gap-2 flex-wrap justify-evenly">
        <Link href={`/${report.reportUrl}`} className="flex-1">
          <Button variant={"outline"} className="w-full">
            View
          </Button>
        </Link>
        <Link href={`/${report.reportUrl}/edit`} className="flex-1"> 
          <Button className="w-full">Configure</Button>
        </Link>
      </div>
    </div>
  );
};

export default ReportItemCard;
