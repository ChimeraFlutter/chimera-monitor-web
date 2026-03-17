import { useEffect, useRef, useCallback } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
});

interface Props {
  chart: string;
}

export default function MermaidChart({ chart }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  const renderChart = useCallback(async () => {
    if (!containerRef.current || !chart.trim()) return;

    try {
      const id = `mermaid-${Date.now()}`;
      const { svg } = await mermaid.render(id, chart);
      if (containerRef.current) {
        containerRef.current.innerHTML = svg;
      }
    } catch {
      if (containerRef.current) {
        containerRef.current.innerHTML = `<pre style="color:#ff4d4f;padding:8px;">Mermaid 渲染失败</pre>`;
      }
    }
  }, [chart]);

  useEffect(() => {
    renderChart();
  }, [renderChart]);

  return <div ref={containerRef} style={{ overflow: 'auto' }} />;
}
