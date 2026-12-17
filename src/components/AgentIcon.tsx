import {
  BookOpen,
  Briefcase,
  FileSearch,
  GitBranch,
  LineChart,
  ListChecks,
  PenTool,
  Scale,
  type LucideProps,
} from 'lucide-react';
import type { AgentId } from '../shared/agents';

export function AgentIcon({ agentId, ...props }: { agentId: AgentId } & LucideProps) {
  switch (agentId) {
    case 'research':
      return <BookOpen {...props} />;
    case 'legal-research':
      return <Scale {...props} />;
    case 'business-intelligence':
      return <LineChart {...props} />;
    case 'content-creation':
      return <PenTool {...props} />;
    case 'career-development':
      return <Briefcase {...props} />;
    case 'productivity':
      return <ListChecks {...props} />;
    case 'document-analysis':
      return <FileSearch {...props} />;
    case 'custom-workflow':
      return <GitBranch {...props} />;
  }
}
