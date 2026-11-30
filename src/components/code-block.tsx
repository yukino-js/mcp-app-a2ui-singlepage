import { useEffect, useState } from 'react'
import { createHighlighterCore } from '@shikijs/core'
import { createJavaScriptRegexEngine } from '@shikijs/engine-javascript'
import typescript from '@shikijs/langs/typescript'
import json from '@shikijs/langs/json'
import githubLight from '@shikijs/themes/github-light'
import githubDark from '@shikijs/themes/github-dark'
import { Icon } from './icons'
import { Card } from './ui/card'
import { ScrollArea } from './ui/scroll-area'
import { cn } from '@/lib/utils'

let highlighter: ReturnType<typeof createHighlighterCore> | undefined

export function CodeBlock({
  code,
  label = 'JSON',
  language = 'json',
  className,
}: {
  code: string
  label?: string
  language?: 'json' | 'typescript'
  className?: string
}) {
  const [highlighted, setHighlighted] = useState<{ code: string; language: string; html: string }>()
  useEffect(() => {
    let active = true
    highlighter ??= createHighlighterCore({
      engine: createJavaScriptRegexEngine(),
      langs: [typescript, json],
      themes: [githubLight, githubDark],
    })
    void highlighter
      .then((shiki) => {
        if (!active) return
        const html = shiki.codeToHtml(code, {
          lang: language,
          themes: { light: 'github-light', dark: 'github-dark' },
          defaultColor: false,
        })
        setHighlighted({ code, language, html })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [code, language])

  const markup = highlighted?.code === code && highlighted.language === language ? highlighted.html : ''
  return (
    <Card className={cn('code-panel', className)}>
      <div className="panel-label">
        <Icon name="code" size={15} />
        {label}
      </div>
      <ScrollArea
        className="code-scroll"
        horizontal
        viewportProps={{ tabIndex: 0, 'aria-label': label }}
      >
        {markup ? (
          <div dangerouslySetInnerHTML={{ __html: markup }} />
        ) : (
          <pre>
            <code>{code}</code>
          </pre>
        )}
      </ScrollArea>
    </Card>
  )
}
