"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { createProject } from "@/lib/supabase/queries/projects";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { ProjectType } from "@/types/database";

const projectSchema = z.object({
  name: z.string().min(2, "Project name must be at least 2 characters."),
  description: z.string().optional(),
  project_type: z.enum([
    "saas_web",
    "mobile",
    "ai_agent",
    "api_backend",
    "chrome_extension",
    "content_tool",
    "other",
  ]),
  github_repo_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

export default function NewProjectPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: "",
      description: "",
      project_type: "saas_web",
      github_repo_url: "",
    },
  });

  async function onSubmit(data: ProjectFormValues) {
    setIsSubmitting(true);
    try {
      // Auto-generate slug from name
      const slug = data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

      const projectData = {
        name: data.name,
        slug,
        description: data.description || null,
        project_type: data.project_type as ProjectType,
        github_repo_url: data.github_repo_url || null,
        status: "active" as const,
        current_phase_number: 1,
        total_phases: 7, // Default estimation
        health_score: 100,
      };

      await createProject(projectData);
      
      toast.success("Project deployed successfully", {
        description: `${data.name} has been added to the War Room.`
      });
      
      router.push("/war-room");
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error("Failed to create project", {
        description: "An unexpected error occurred. Please try again."
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-8 space-y-8">
      <div className="space-y-4">
        <Link href="/war-room" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-ml-4 text-muted-foreground")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to War Room
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New Project</h1>
          <p className="text-muted-foreground mt-1">
            Initialize a new operation in the Build Continuity Engine.
          </p>
        </div>
      </div>

      <div className="p-6 border rounded-xl bg-card">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Build Continuity Engine" {...field} />
                  </FormControl>
                  <FormDescription>
                    This is the internal codename for your operation.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="What is the objective of this project?"
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="project_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a project type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="saas_web">SaaS / Web App</SelectItem>
                      <SelectItem value="mobile">Mobile App</SelectItem>
                      <SelectItem value="ai_agent">AI Agent / Copilot</SelectItem>
                      <SelectItem value="api_backend">API / Backend Service</SelectItem>
                      <SelectItem value="chrome_extension">Chrome Extension</SelectItem>
                      <SelectItem value="content_tool">Content / Internal Tool</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="github_repo_url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>GitHub Repository URL (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="https://github.com/username/repo" {...field} />
                  </FormControl>
                  <FormDescription>
                    Link this project to a GitHub repository to automatically track commits and velocity.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end pt-4 border-t">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Initialize Project
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
