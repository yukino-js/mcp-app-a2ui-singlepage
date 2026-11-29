import { LitElement } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { unsafeHTML } from 'lit/directives/unsafe-html.js'
import { createHighlighterCore } from '@shikijs/core'
import { createJavaScriptRegexEngine } from '@shikijs/engine-javascript'
import typescript from '@shikijs/langs/typescript'
import json from '@shikijs/langs/json'
import githubLight from '@shikijs/themes/github-light'
import githubDark from '@shikijs/themes/github-dark'
import { icon } from './icons'

let highlighter: ReturnType<typeof createHighlighterCore> | undefined

@customElement('deck-code')
export class DeckCode extends LitElement {
  @property({ attribute: false }) accessor code = ''
  @property({ type: String }) accessor label = 'JSON'
  @property({ type: String }) accessor language = 'json'
  @state() private accessor highlighted = ''

  createRenderRoot() {
    return this
  }

  protected updated(changes: Map<PropertyKey, unknown>) {
    if (changes.has('code') || changes.has('language')) void this.highlight()
  }

  private async highlight() {
    const { code, language } = this
    if (!code) return
    try {
      highlighter ??= createHighlighterCore({
        engine: createJavaScriptRegexEngine(),
        langs: [typescript, json],
        themes: [githubLight, githubDark],
      })
      const shiki = await highlighter
      if (code === this.code && language === this.language) {
        this.highlighted = shiki.codeToHtml(code, {
          lang: language,
          themes: { light: 'github-light', dark: 'github-dark' },
          defaultColor: false,
        })
      }
    } catch {
      this.highlighted = ''
    }
  }

  protected willUpdate(changes: Map<PropertyKey, unknown>) {
    if (changes.has('code') || changes.has('language')) this.highlighted = ''
  }

  render() {
    return (
      <div class="code-panel">
        <div class="panel-label">
          {icon('code', 15)}
          {this.label}
        </div>
        <div class="code-scroll" tabindex="0" aria-label={this.label}>
          {this.highlighted ? (
            unsafeHTML(this.highlighted)
          ) : (
            <pre>
              <code>{this.code}</code>
            </pre>
          )}
        </div>
      </div>
    )
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'deck-code': DeckCode
  }
}
