'use client';

import React from 'react';

interface FormattedMessageProps {
  text: string;
  className?: string;
}

function renderInlineSegments(line: string, lineKey: string): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${lineKey}-b-${idx}`} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={`${lineKey}-t-${idx}`}>{part}</React.Fragment>;
  });
}

/**
 * Безопасно отображает текст ответа помощника с поддержкой **жирного** и *курсивного* выделения
 * без использования dangerouslySetInnerHTML.
 */
export function FormattedMessage({ text, className = '' }: FormattedMessageProps) {
  const lines = text.split('\n');

  return (
    <div className={className ? `space-y-0.5 ${className}` : 'space-y-0.5'}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={`sp-${idx}`} className="h-1.5" aria-hidden="true" />;
        }

        const isItalicLine =
          trimmed.startsWith('*') &&
          trimmed.endsWith('*') &&
          !trimmed.startsWith('**') &&
          trimmed.length > 2;

        if (isItalicLine) {
          return (
            <p key={`ln-${idx}`} className="italic opacity-90">
              {renderInlineSegments(trimmed.slice(1, -1), `ln-${idx}`)}
            </p>
          );
        }

        return <p key={`ln-${idx}`}>{renderInlineSegments(line, `ln-${idx}`)}</p>;
      })}
    </div>
  );
}
