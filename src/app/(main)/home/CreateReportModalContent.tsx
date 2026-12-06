"use client";

import { useRouter } from "next/navigation";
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
import { createReportListItem } from "@/lib/pg/queries";
import { useToast } from "@/components/ui/use-toast";
import { ReportListEntityT } from "./useHomeState";

type FormData = z.infer<typeof CreateReportFormSchema>;
type CreateReportContentPropsT = {
  onAddSuccess: (report: ReportListEntityT) => void;
};
export const CreateReportContent = ({onAddSuccess}:CreateReportContentPropsT) => {
  const { clearState } = useModal();
  const [submitError, setSubmitError] = useState("");
  const { toast } = useToast();

  const form = useForm<FormData>({
    mode: "onSubmit",
    resolver: zodResolver(CreateReportFormSchema),
    defaultValues: { reportName: "", reportUrl: "" },
  });

  const onSubmit: SubmitHandler<FormData> = async (formData) => {
    setSubmitError("");
    try {
      // Simulate an API call
      const response = await createReportListItem(formData);

      if (response?.error) {
        if (response?.error?.code == "23505") {
          form.setError("reportUrl", {
            message: "Dashboard URL should be unique.",
          });
        } else {
          setSubmitError("Something went wrong.Please try again later.");
        }
      } else {
        onAddSuccess(formData);
        clearState();
        toast({
          title: `${formData.reportName} successfully added.`,
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setSubmitError(
        "An error occurred while submitting the form. Please try again."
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
          {form.formState.isSubmitting ? "Submitting..." : "Create Dashboard"}
        </Button>
      </form>
    </Form>
  );
};
