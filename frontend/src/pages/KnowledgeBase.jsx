import { BookOpen } from 'lucide-react';
import ComingSoon from '../components/common/ComingSoon';

export default function KnowledgeBase() {
  return (
    <ComingSoon
      icon={BookOpen}
      title="Knowledge Base"
      description="Upload documents and let OpenClaw chunk, embed, and retrieve them for RAG-grounded answers in Chat."
      bullets={[
        'Upload PDF, DOCX, TXT, Markdown, CSV, JSON',
        'Index website URLs, YouTube URLs, and GitHub repos',
        'Automatic chunking + embedding pipeline',
        'Semantic search, re-index, and delete controls',
      ]}
    />
  );
}
