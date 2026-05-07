import { Project } from "@/types/database";
import { formatDistanceToNow } from "date-fns";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, Clock, CheckCircle2, PlayCircle, Lock } from "lucide-react";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  // Compute progress percentage
  const progress = project.total_phases && project.current_phase_number 
    ? (project.current_phase_number / project.total_phases) * 100 
    : 0;

  // Status color mapping
  const statusColors = {
    active: "bg-green-500/10 text-green-500 border-green-500/20",
    stalled: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    dead: "bg-red-500/10 text-red-500 border-red-500/20",
    shipped: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    archived: "bg-gray-500/10 text-gray-500 border-gray-500/20",
    deleted: "bg-red-900/10 text-red-900 border-red-900/20",
  };

  const statusIcons = {
    active: <PlayCircle className="w-3 h-3 mr-1" />,
    stalled: <Clock className="w-3 h-3 mr-1" />,
    dead: <Lock className="w-3 h-3 mr-1" />,
    shipped: <CheckCircle2 className="w-3 h-3 mr-1" />,
    archived: <Lock className="w-3 h-3 mr-1" />,
    deleted: <AlertCircle className="w-3 h-3 mr-1" />,
  };

  return (
    <Card className="flex flex-col overflow-hidden transition-all hover:shadow-md hover:border-primary/50">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-xl font-bold truncate">
              {project.name}
            </CardTitle>
            <CardDescription className="line-clamp-2 min-h-[40px]">
              {project.description || "No description provided."}
            </CardDescription>
          </div>
          <Badge 
            variant="outline" 
            className={`capitalize whitespace-nowrap ml-2 ${statusColors[project.status]}`}
          >
            {statusIcons[project.status]}
            {project.status}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 pb-3 space-y-4">
        {/* Phase Progress */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground font-medium">
              Phase {project.current_phase_number || 0} of {project.total_phases || '?'}
            </span>
            <span className="text-muted-foreground">
              {Math.round(progress)}%
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Tech Stack Tags */}
        {project.tech_stack && project.tech_stack.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {project.tech_stack.slice(0, 3).map((tech) => (
              <Badge key={tech} variant="secondary" className="text-xs">
                {tech}
              </Badge>
            ))}
            {project.tech_stack.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{project.tech_stack.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* Blocker Alert */}
        {project.has_blocker && (
          <div className="flex items-start gap-2 p-2.5 mt-2 text-sm text-red-600 bg-red-50 dark:bg-red-950/30 dark:text-red-400 rounded-md border border-red-100 dark:border-red-900/50">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span className="line-clamp-2">
              <span className="font-semibold mr-1">Blocked:</span>
              {project.blocker_description}
            </span>
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-3 border-t bg-muted/20 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center">
          <Clock className="w-3 h-3 mr-1" />
          {project.last_activity_at 
            ? `Active ${formatDistanceToNow(new Date(project.last_activity_at), { addSuffix: true })}` 
            : "No recent activity"}
        </div>
        
        {project.health_score !== null && (
          <div className="flex items-center gap-1.5 font-medium">
            <span className={`h-2 w-2 rounded-full ${
              project.health_score >= 80 ? 'bg-green-500' :
              project.health_score >= 50 ? 'bg-yellow-500' : 'bg-red-500'
            }`} />
            Health: {project.health_score}
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
