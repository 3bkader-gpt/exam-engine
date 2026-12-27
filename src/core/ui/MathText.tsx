import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { formatTexDigits } from '../format/digits';
import { useDigits, useMathDigits, useExam } from '../context';

export const Ltr: React.FC<{
  children: React.ReactNode;
  mono?: boolean;
  style?: React.CSSProperties;
}> = ({ children, mono = false, style }) => (
  <span
    dir="ltr"
    style={{
      display: 'inline-block',
      unicodeBidi: 'isolate',
      fontVariantNumeric: mono ? 'tabular-nums' : undefined,
      ...style,
    }}
  >
    {children}
  </span>
);

/** Renders one TeX expression, isolated LTR, with the subject's math digits. */
export const Tex: React.FC<{
  tex: string;
  display?: boolean;
  color?: string;
  fontSize?: number;
}> = ({ tex, display = false, color, fontSize = 34 }) => {
  const mathDigits = useMathDigits();
  const html = useMemo(() => {
    const source = formatTexDigits(tex, mathDigits);
    return katex.renderToString(source, { displayMode: display, throwOnError: false });
  }, [tex, display, mathDigits]);

  return (
    <span
      dir="ltr"
      style={{
        display: display ? 'block' : 'inline-block',
        unicodeBidi: 'isolate',
        color,
        fontSize,
        textAlign: display ? 'center' : undefined,
        lineHeight: 1.45,
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

type Segment = { kind: 'text' | 'inline' | 'block'; value: string };

const splitSegments = (text: string): Segment[] => {
  const segments: Segment[] = [];
  const pattern = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let last = 0;
  let match: RegExpExecArray | null = pattern.exec(text);

  while (match) {
    if (match.index > last) {
      segments.push({ kind: 'text', value: text.slice(last, match.index) });
    }
    if (match[1] !== undefined) {
      segments.push({ kind: 'block', value: match[1] });
    } else if (match[2] !== undefined) {
      segments.push({ kind: 'inline', value: match[2] });
    }
    last = pattern.lastIndex;
    match = pattern.exec(text);
  }

  if (last < text.length) {
    segments.push({ kind: 'text', value: text.slice(last) });
  }
  return segments;
};

/**
 * Text with inline `$...$` and block `$$...$$` TeX.
 * Plain text runs through formatDigits so every visible number obeys the subject rule.
 */
export const MathText: React.FC<{
  text: string;
  fontSize?: number;
  lineHeight?: number;
  color?: string;
  display?: boolean;
  style?: React.CSSProperties;
}> = ({ text, fontSize = 34, lineHeight = 1.6, color, display = false, style }) => {
  const d = useDigits();
  const { config } = useExam();
  const rtl = (config.explanationLanguage ?? config.examLanguage) === 'ar';
  const segments = useMemo(() => splitSegments(text), [text]);

  return (
    <div dir="auto" style={{ fontSize, lineHeight, color, ...style }}>
      {segments.map((segment, index) => {
        if (segment.kind === 'text') {
          const previous = segments[index - 1];
          // A punctuation mark right after a formula must stay inside the RTL run,
          // otherwise it jumps to the wrong side of the equation.
          const escaped = rtl && previous?.kind === 'inline' ? `\u200F${segment.value}` : segment.value;
          return <React.Fragment key={index}>{d(escaped)}</React.Fragment>;
        }
        if (segment.kind === 'inline') {
          return (
            <bdi
              key={index}
              dir="ltr"
              style={{
                display: 'inline-block',
                verticalAlign: 'middle',
                unicodeBidi: 'isolate',
                marginInline: '0.2em',
                paddingBlock: '0.12em',
              }}
            >
              <Tex tex={segment.value} fontSize={fontSize * 1.02} />
            </bdi>
          );
        }
        return (
          <div key={index} style={{ margin: '10px 0' }}>
            <Tex tex={segment.value} display fontSize={display ? fontSize * 1.2 : fontSize * 1.05} />
          </div>
        );
      })}
    </div>
  );
};

/** Numeric / mixed string with the subject's UI digits. */
export const Num: React.FC<{ value: string | number; style?: React.CSSProperties }> = ({
  value,
  style,
}) => {
  const d = useDigits();
  return <span style={style}>{d(value)}</span>;
};
