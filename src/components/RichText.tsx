import { Fragment, type ReactNode } from 'react'

type Block = { type: 'p' | 'ul'; lines: string[] }

const BOLD_PATTERN = /(\*\*[^*]+\*\*)/
const BULLET_PATTERN = /^\s*[-*•]\s+/

function renderInline(text: string, key: string): ReactNode[] {
  return text
    .split(BOLD_PATTERN)
    .filter(Boolean)
    .map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return <strong key={`${key}-b${index}`}>{part.slice(2, -2)}</strong>
      }
      return <Fragment key={`${key}-t${index}`}>{part}</Fragment>
    })
}

function parseBlocks(text: string): Block[] {
  const blocks: Block[] = []
  let current: Block | null = null

  const flush = () => {
    if (current) blocks.push(current)
    current = null
  }

  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed) {
      flush()
      continue
    }

    const isBullet = BULLET_PATTERN.test(line)
    if (isBullet) {
      if (!current || current.type !== 'ul') {
        flush()
        current = { type: 'ul', lines: [] }
      }
      current.lines.push(trimmed.replace(BULLET_PATTERN, ''))
      continue
    }

    if (!current || current.type !== 'p') {
      flush()
      current = { type: 'p', lines: [] }
    }
    current.lines.push(line)
  }

  flush()
  return blocks
}

type RichTextProps = {
  text: string
  className?: string
}

/**
 * Описание с переносами строк, абзацами, списками и **жирным** текстом.
 * Пустая строка начинает новый абзац, одиночный перенос — новую строку.
 */
export function RichText({ text, className }: RichTextProps) {
  const blocks = parseBlocks(text)
  if (blocks.length === 0) return null

  return (
    <div className={className ? `rich-text ${className}` : 'rich-text'}>
      {blocks.map((block, blockIndex) =>
        block.type === 'ul' ? (
          <ul key={blockIndex}>
            {block.lines.map((line, lineIndex) => (
              <li key={lineIndex}>{renderInline(line, `${blockIndex}-${lineIndex}`)}</li>
            ))}
          </ul>
        ) : (
          <p key={blockIndex}>
            {block.lines.map((line, lineIndex) => (
              <Fragment key={lineIndex}>
                {lineIndex > 0 && <br />}
                {renderInline(line, `${blockIndex}-${lineIndex}`)}
              </Fragment>
            ))}
          </p>
        ),
      )}
    </div>
  )
}
