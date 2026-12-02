import dark16 from '../../public/favicon-16x16-dark.png?inline'
import light16 from '../../public/favicon-16x16.png?inline'
import dark32 from '../../public/favicon-32x32-dark.png?inline'
import light32 from '../../public/favicon-32x32.png?inline'
import darkSvg from '../../public/favicon-dark.svg?inline'
import lightSvg from '../../public/favicon.svg?inline'

const icons = {
  light: { svg: lightSvg, '16': light16, '32': light32 },
  dark: { svg: darkSvg, '16': dark16, '32': dark32 },
}

export const brandIcons = { light: lightSvg, dark: darkSvg }

function applyFavicon() {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
  const active = icons[theme]
  for (const link of document.querySelectorAll<HTMLLinkElement>('link[data-favicon]')) {
    const key = link.dataset.favicon
    if (key === 'svg' || key === '16' || key === '32') link.href = active[key]
  }
}

export function initThemeIcon() {
  applyFavicon()
  new MutationObserver(applyFavicon).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
}
