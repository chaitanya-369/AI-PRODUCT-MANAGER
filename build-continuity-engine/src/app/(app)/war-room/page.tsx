import { getProjects } from "@/lib/supabase/queries/projects";
import { ProjectCard } from "@/components/war-room/ProjectCard";
import { buttonVariants } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";

export default async function WarRoomPage() {
  const projects = await getProjects();

  const activeProjects: typeof projects = [];
  const otherProjects: typeof projects = [];

  for (let i = 0; i < projects.length; i++) {
    const p = projects[i];
    if (p.status === 'active' || p.status === 'stalled') {
      activeProjects.push(p);
    } else {
      otherProjects.push(p);
    }
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">War Room</h1>
          <p className="text-muted-foreground mt-1">
            Tactical overview of your active deployments.
          </p>
        </div>
        <Link href="/projects/new" className={buttonVariants({ variant: "default" })}>
          <Plus className="w-4 h-4 mr-2" />
          New Project
        </Link>
      </div>

      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight mb-4 border-b pb-2">Active Front</h2>
          {activeProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {activeProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <div className="text-center p-12 border rounded-lg bg-muted/10 border-dashed">
              <h3 className="text-lg font-medium">No active projects</h3>
              <p className="text-muted-foreground mt-1 mb-4">You have no active projects on the front lines.</p>
              <Link href="/projects/new" className={buttonVariants({ variant: "outline" })}>Start a Deployment</Link>
            </div>
          )}
        </div>

        {otherProjects.length > 0 && (
          <div className="pt-4">
            <h2 className="text-xl font-semibold tracking-tight mb-4 border-b pb-2 text-muted-foreground">Other Operations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 opacity-75">
              {otherProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
