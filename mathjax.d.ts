// mathjax.d.ts
interface MathJaxConfig {
  tex: {
    inlineMath: string[][];
  };
  svg: {
    fontCache: 'global' | 'local' | 'none';
  };
}

interface MathJaxObject {
  typesetPromise: (elements?: Element[]) => Promise<void>;
}

declare global {
  const MathJax: MathJaxObject;
  interface Window {
    MathJax?: MathJaxConfig;
  }
}

export {};