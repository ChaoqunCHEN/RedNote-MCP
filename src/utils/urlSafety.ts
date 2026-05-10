const ALLOWED_HOSTS = new Set([
  'www.xiaohongshu.com',
  'xiaohongshu.com',
  'xhslink.com',
  'www.xhslink.com',
  'www.rednote.com',
  'rednote.com',
])

const BLOCKED_PROTOCOLS = new Set(['file:', 'ftp:', 'data:', 'javascript:', 'ws:', 'wss:'])

function isPrivateOrLocalHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '')

  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host.endsWith('.local')
  ) {
    return true
  }

  const parts = host.split('.').map((part) => Number(part))
  if (parts.length === 4 && parts.every((part) => Number.isInteger(part) && part >= 0 && part <= 255)) {
    const [a, b] = parts
    return (
      a === 10 ||
      a === 127 ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 169 && b === 254)
    )
  }

  return false
}

export function assertSafeRedNoteUrl(rawUrl: string): string {
  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new Error('Invalid URL. Expected a full https:// URL for xiaohongshu.com, rednote.com, or xhslink.com.')
  }

  if (BLOCKED_PROTOCOLS.has(parsed.protocol) || !['https:', 'http:'].includes(parsed.protocol)) {
    throw new Error(`Blocked URL protocol: ${parsed.protocol}`)
  }

  if (isPrivateOrLocalHost(parsed.hostname)) {
    throw new Error(`Blocked local/private host: ${parsed.hostname}`)
  }

  if (!ALLOWED_HOSTS.has(parsed.hostname.toLowerCase())) {
    throw new Error(`Blocked non-XHS/RedNote host: ${parsed.hostname}`)
  }

  if (parsed.protocol !== 'https:' && !parsed.hostname.toLowerCase().endsWith('xhslink.com')) {
    throw new Error('Only xhslink.com share links may use http; other URLs must use https.')
  }

  return parsed.toString()
}
