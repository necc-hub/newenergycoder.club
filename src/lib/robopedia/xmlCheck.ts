export function findXmlStructureErrors(xml: string): string[] {
  const stripped = xml.replace(/<!--[\s\S]*?-->/g, '')
  const stack: string[] = []
  const errors: string[] = []
  const tags = stripped.match(/<\/?[A-Za-z_][^>]*>/g) ?? []
  for (const tag of tags) {
    if (tag.endsWith('/>') || tag.startsWith('<?')) continue
    if (tag.startsWith('</')) {
      const name = tag.slice(2, -1).trim()
      const open = stack.pop()
      if (open !== name) errors.push(`闭合标签 </${name}> 与 ${open ?? '空栈'} 不匹配`)
    } else {
      stack.push(tag.slice(1).split(/\s|>/)[0])
    }
  }
  if (stack.length > 0) errors.push(`未闭合标签: ${stack.join(', ')}`)
  return errors
}
