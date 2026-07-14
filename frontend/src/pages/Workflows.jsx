import { Workflow } from 'lucide-react';
import ComingSoon from '../components/common/ComingSoon';

export default function Workflows() {
  return (
    <ComingSoon
      icon={Workflow}
      title="Workflow Builder"
      description="A no-code, drag-and-drop canvas for chaining triggers, conditions, tool calls, and AI steps."
      bullets={[
        'Trigger, Condition, Loop, Delay, and Webhook nodes',
        'Tool Call, AI, and Memory nodes wired to your agent',
        'Save and run workflows on demand or on a schedule',
      ]}
    />
  );
}
