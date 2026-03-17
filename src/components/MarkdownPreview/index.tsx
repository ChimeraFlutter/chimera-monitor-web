import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import MermaidChart from '../MermaidChart';
import type { Components } from 'react-markdown';

interface Props {
  content: string;
}

export default function MarkdownPreview({ content }: Props) {
  const components: Components = {
    code({ className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      const lang = match?.[1];

      // Mermaid 图表
      if (lang === 'mermaid') {
        return <MermaidChart chart={String(children).replace(/\n$/, '')} />;
      }

      // 代码块
      if (lang) {
        return (
          <code className={className} {...props}>
            {children}
          </code>
        );
      }

      // 行内代码
      return (
        <code
          style={{
            background: 'rgba(255,255,255,0.06)',
            padding: '2px 6px',
            borderRadius: 4,
            fontSize: '0.9em',
          }}
          {...props}
        >
          {children}
        </code>
      );
    },
    table({ children }) {
      return (
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              borderCollapse: 'collapse',
              width: '100%',
              margin: '12px 0',
            }}
          >
            {children}
          </table>
        </div>
      );
    },
    th({ children }) {
      return (
        <th
          style={{
            border: '1px solid rgba(255,255,255,0.15)',
            padding: '8px 12px',
            background: 'rgba(255,255,255,0.04)',
            textAlign: 'left',
          }}
        >
          {children}
        </th>
      );
    },
    td({ children }) {
      return (
        <td
          style={{
            border: '1px solid rgba(255,255,255,0.1)',
            padding: '8px 12px',
          }}
        >
          {children}
        </td>
      );
    },
  };

  return (
    <div style={{ color: 'rgba(255,255,255,0.85)', lineHeight: 1.8 }}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
