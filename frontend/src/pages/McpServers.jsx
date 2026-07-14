import { Server } from 'lucide-react';
import ComingSoon from '../components/common/ComingSoon';

export default function McpServers() {
  return (
    <ComingSoon
      icon={Server}
      title="MCP Servers"
      description="Connect Model Context Protocol servers so OpenClaw can call their tools directly from Chat."
      bullets={[
        'Add servers over stdio, HTTP, or SSE transport',
        'Configure command, arguments, and environment variables',
        'Test connection, enable/disable, and view live logs',
        'Run multiple MCP servers side by side',
      ]}
    />
  );
}
