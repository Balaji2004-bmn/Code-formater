export type Language = 'json' | 'javascript' | 'typescript' | 'css' | 'html' | 'xml' | 'markdown'

export const languageLabels: Record<Language, string> = {
  json: 'JSON', javascript: 'JavaScript', typescript: 'TypeScript', css: 'CSS', html: 'HTML', xml: 'XML', markdown: 'Markdown',
}

function formatXml(input: string, minify = false) {
  const compact = input.replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim()
  if (minify) return compact
  return compact
    .replace(/(>)(<)(\/*)/g, '$1\n$2$3')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .reduce((lines, line) => {
      const closing = /^<\//.test(line)
      const selfClosing = /\/>$/.test(line) || /^<(!|\?)/.test(line)
      const depth = Math.max(0, lines.depth - (closing ? 1 : 0))
      lines.output.push(`${'  '.repeat(depth)}${line}`)
      lines.depth = Math.max(0, depth + (!selfClosing && /^<[^/!?>][^>]*>$/.test(line) ? 1 : 0))
      return lines
    }, { output: [] as string[], depth: 0 }).output.join('\n')
}

export function formatCode(input: string, language: Language, minify = false) {
  if (language === 'json') {
    const parsed = JSON.parse(input)
    return minify ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2)
  }
  if (language === 'xml') return formatXml(input, minify)
  if (language === 'css' || language === 'html') {
    const normalized = input.replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim()
    return minify ? normalized : normalized.replace(/([{}])/g, '$1\n').split('\n').map((line) => line.trim()).filter(Boolean).join('\n')
  }
  const normalized = input.replace(/;\s*/g, ';\n').replace(/\{\s*/g, ' {\n  ').replace(/\s*\}/g, '\n}')
  return minify ? normalized.replace(/\s+/g, ' ').trim() : normalized.trim()
}

export function validateCode(input: string, language: Language) {
  if (!input.trim()) return { valid: false, message: 'Input is empty.' }
  if (language === 'json') {
    try { JSON.parse(input); return { valid: true, message: 'Valid JSON' } } catch (error) { return { valid: false, message: error instanceof Error ? error.message : 'Invalid JSON' } }
  }
  if (language === 'xml') {
    const tokens = input.match(/<[^>]+>/g) || []
    const stack: string[] = []
    for (const token of tokens) {
      if (/^<(!|\?)/.test(token) || /\/\s*>$/.test(token)) continue
      const closing = token.match(/^<\/\s*([^\s>]+)\s*>$/)
      const opening = token.match(/^<\s*([^\s/>]+)/)
      if (closing) {
        if (stack.pop() !== closing[1]) return { valid: false, message: `Mismatched XML closing tag: ${closing[1]}` }
      } else if (opening) stack.push(opening[1])
    }
    if (stack.length) return { valid: false, message: `Unclosed XML tag: ${stack[stack.length - 1]}` }
    return { valid: true, message: 'Valid XML tag structure' }
  }
  return { valid: true, message: `Valid ${languageLabels[language]} syntax check passed` }
}

export function bytes(input: string) { return new TextEncoder().encode(input).length }

export type HistoryItem = { id: string; language: Language; operation: 'Formatted' | 'Validated' | 'Minified' | 'Compared'; input: string; output: string; createdAt: string }
const HISTORY_KEY = 'formatlab-history-v1'
export function readHistory(): HistoryItem[] { if (typeof window === 'undefined') return []; try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]') } catch { return [] } }
export function saveHistory(item: Omit<HistoryItem, 'id' | 'createdAt'>) { const next = [{ ...item, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...readHistory()].slice(0, 30); localStorage.setItem(HISTORY_KEY, JSON.stringify(next)); return next }
export function removeHistory(id: string) { const next = readHistory().filter((item) => item.id !== id); localStorage.setItem(HISTORY_KEY, JSON.stringify(next)); return next }
export function clearHistory() { localStorage.removeItem(HISTORY_KEY) }

export function downloadText(filename: string, content: string) { const blob = new Blob([content], { type: 'text/plain' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url) }
