"use client";

import React, { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { CreateReportFormSchema, REPORT_TITLE_MAX } from "@/lib/types";
import { replaceSpecialCharacters } from "@/lib/utils";
import useReportsListStore from "@/store/reportsListStore";
import { useModal } from "@/app/providers/modalProvider";
import { ReportListEntityT } from "./useHomeState";
import { onUpdateReportDetails } from "@/lib/pg/queries";
import { useToast } from "@/components/ui/use-toast";

type FormData = z.infer<typeof CreateReportFormSchema>;

type EditReportContentProps = {
  report: ReportListEntityT;
  onUpdateSuccess: (reportUrl: string, report: ReportListEntityT) => void;
};

export const EditReportContent: React.FC<EditReportContentProps> = ({
  report,
  onUpdateSuccess,
}) => {
  const { clearState } = useModal();
  const [submitError, setSubmitError] = useState("");
  const { toast } = useToast();

  const form = useForm<FormData>({
    mode: "onSubmit",
    resolver: zodResolver(CreateReportFormSchema),
    defaultValues: {
      reportName: report.reportName,
      reportUrl: report.reportUrl,
    },
  });

  const onSubmit: SubmitHandler<FormData> = async (formData) => {
    setSubmitError("");
    try {
      const response = await onUpdateReportDetails(report.reportUrl, formData);
      if (!response?.error) {
        onUpdateSuccess(report.reportUrl, formData);
        clearState();
        toast({
          description: "Dashboard details updated.",
        });
      } else {
        if (response?.error?.code == "23505") {
          form.setError("reportUrl", {
            message: "Dashboard URL should be unique.",
          });
        } else {
          setSubmitError("Failed to update the dashboard details.");
        }
      }
    } catch (error) {
      console.error("Error updating form:", error);
      setSubmitError(
        "An error occurred while updating the form. Please try again."
      );
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex w-full flex-col gap-4"
      >
        <FormField
          control={form.control}
          name="reportName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Dashboard name</FormLabel>
              <FormControl>
                <Input type="text" placeholder="Dashboard name" maxLength={REPORT_TITLE_MAX} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="reportUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Dashboard URL</FormLabel>
              <FormControl>
                <Input
                  type="text"
                  placeholder="dashboard-url"
                  {...field}
                  onChange={(e) => {
                    const transformedValue = replaceSpecialCharacters(
                      e.target.value,
                      "_"
                    );
                    field.onChange(transformedValue);
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {submitError && <FormMessage>{submitError}</FormMessage>}
        <Button
          type="submit"
          className="w-full"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? "Updating..." : "Update Dashboard"}
        </Button>
      </form>
    </Form>
  );
};
