import React from 'react';
import {
  BookOpen,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  Lock,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import type { CollectionIconKey } from '../../types/flashmind';

export const CollectionIcon: React.FC<{ iconKey: CollectionIconKey; className?: string }> = ({
  iconKey,
  className = 'h-4 w-4',
}) => {
  switch (iconKey) {
    case 'python':
      return <Code2 className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'database':
      return <Database className={className} />;
    case 'network':
      return <Globe className={className} />;
    case 'algorithm':
      return <Sparkles className={className} />;
    case 'architecture':
      return <Layers className={className} />;
    case 'security':
      return <Lock className={className} />;
    case 'literature':
      return <ScrollText className={className} />;
    case 'book':
    default:
      return <BookOpen className={className} />;
  }
};
