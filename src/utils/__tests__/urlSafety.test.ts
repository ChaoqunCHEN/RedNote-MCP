import { assertSafeRedNoteUrl } from '../urlSafety'

describe('assertSafeRedNoteUrl', () => {
  it('allows expected XHS and RedNote hosts', () => {
    expect(assertSafeRedNoteUrl('https://www.xiaohongshu.com/explore/abc')).toBe('https://www.xiaohongshu.com/explore/abc')
    expect(assertSafeRedNoteUrl('https://www.rednote.com/explore/abc')).toBe('https://www.rednote.com/explore/abc')
    expect(assertSafeRedNoteUrl('http://xhslink.com/aBc123')).toBe('http://xhslink.com/aBc123')
  })

  it('blocks localhost and private network URLs', () => {
    expect(() => assertSafeRedNoteUrl('http://localhost:8080')).toThrow(/local\/private/i)
    expect(() => assertSafeRedNoteUrl('http://127.0.0.1:8080')).toThrow(/local\/private/i)
    expect(() => assertSafeRedNoteUrl('http://192.168.1.1')).toThrow(/local\/private/i)
    expect(() => assertSafeRedNoteUrl('http://10.0.0.1')).toThrow(/local\/private/i)
  })

  it('blocks non-XHS hosts and unsafe protocols', () => {
    expect(() => assertSafeRedNoteUrl('https://example.com')).toThrow(/non-XHS\/RedNote/i)
    expect(() => assertSafeRedNoteUrl('file:///etc/passwd')).toThrow(/protocol/i)
    expect(() => assertSafeRedNoteUrl('javascript:alert(1)')).toThrow(/protocol/i)
  })

  it('requires https except xhslink share links', () => {
    expect(() => assertSafeRedNoteUrl('http://www.xiaohongshu.com/explore/abc')).toThrow(/https/i)
    expect(() => assertSafeRedNoteUrl('http://www.rednote.com/explore/abc')).toThrow(/https/i)
  })
})
