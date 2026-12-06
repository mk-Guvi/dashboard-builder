"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useModal } from "@/app/providers/modalProvider";
import { createReportListItem } from "@/lib/pg/queries";
import { nextReportUrl, reportTemplates } from "./reportTemplates";
import { ReportListEntityT } from "./useHomeState";

type TemplatesModalContentProps = {
  takenUrls: string[];
  onAddSuccess: (report: ReportListEntityT) => void;
};

export function TemplatesModalContent({ takenUrls, onAddSuccess }: TemplatesModalContentProps) {
  const { clearState } = useModal();
  const { toast } = useToast();
  const [taken, setTaken] = useState(() => new Set(takenUrls));
  const [pendingSlug, setPendingSlug] = useState<string | null>(null);
  const [error, setError] = useState("");

  const createFromTemplate = async (slug: string) => {
    const template = reportTemplates.find((item) => item.slug === slug);
    if (!template || pendingSlug) return;
    setPendingSlug(slug);
    setError("");
    const reserved = new Set(taken);
    let reportUrl = nextReportUrl(template.slug, reserved);
    try {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const response = await createReportListItem({
          reportName: template.name,
          reportUrl,
          draftState: template.state,
          mainState: template.state,
        });
        if (!response?.error) {
          const report = { reportName: template.name, reportUrl };
          reserved.add(reportUrl);
          setTaken(reserved);
          onAddSuccess(report);
          clearState();
          toast({ title: `${template.name} successfully added.` });
          return;
        }
        if (String(response.error.code) !== "23505") {
          setError("Something went wrong. Please try again later.");
          return;
        }
        reserved.add(reportUrl);
        reportUrl = nextReportUrl(template.slug, reserved);
      }
      setError("Could not find an open dashboard URL. Please try again.");
    } catch (cause) {
      console.error("Error creating report from template:", cause);
      setError("An error occurred while adding the template. Please try again.");
    } finally {
      setPendingSlug(null);
    }
  };

  return (
    <ul className="flex w-full flex-col gap-3 sm:w-[32rem]">
      {reportTemplates.map((template) => (
        <li key={template.slug} className="flex gap-3 rounded-md border p-3">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md bg-muted">
            <Image
              src={template.placeholder.src}
              alt={template.placeholderAlt}
              width={48}
              height={48}
              className="h-12 w-12 object-contain"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <h2 className="text-sm font-medium">{template.name}</h2>
            <p className="text-sm text-muted-foreground">{template.description}</p>
            <div>
              <Button
                size="sm"
                onClick={() => createFromTemplate(template.slug)}
                disabled={pendingSlug !== null}
              >
                {pendingSlug === template.slug ? "Adding..." : "Use"}
              </Button>
            </div>
          </div>
        </li>
      ))}
      {error ? (
        <li>
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        </li>
      ) : null}
    </ul>
  );
}
