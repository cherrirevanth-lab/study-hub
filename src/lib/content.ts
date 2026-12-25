function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function inlineMd(escaped: string) {
  return escaped
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '<em>$1</em>')
}

/**
 * Renders stored lesson/assignment text to HTML.
 * Supports: # / ## headings, - bullets, **bold**, *italic*, paragraphs.
 * Handles literal "\n" sequences stored in older seed rows.
 */
export function renderContentToHtml(raw: string) {
  const text = raw.replace(/\\n/g, '\n')
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  const parts: string[] = []
  let inList = false
  const closeList = () => {
    if (inList) {
      parts.push('</ul>')
      inList = false
    }
  }
  for (const line of lines) {
    if (line.startsWith('## ')) {
      closeList()
      parts.push(`<h3>${inlineMd(escapeHtml(line.slice(3)))}</h3>`)
    } else if (line.startsWith('# ')) {
      closeList()
      parts.push(`<h2>${inlineMd(escapeHtml(line.slice(2)))}</h2>`)
    } else if (line.startsWith('- ') || line.startsWith('• ')) {
      if (!inList) {
        parts.push('<ul>')
        inList = true
      }
      parts.push(`<li>${inlineMd(escapeHtml(line.slice(2)))}</li>`)
    } else if (line.startsWith('|')) {
      closeList()
      const cells = line.split('|').map((c) => c.trim()).filter(Boolean)
      parts.push(`<p>${inlineMd(escapeHtml(cells.join(' — ')))}</p>`)
    } else {
      closeList()
      parts.push(`<p>${inlineMd(escapeHtml(line))}</p>`)
    }
  }
  closeList()
  return parts.join('')
}
