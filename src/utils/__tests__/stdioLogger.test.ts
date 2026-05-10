import { createStdioLogger } from '../stdioLogger'

jest.mock('../logger')

describe('createStdioLogger', () => {
  let cleanup: () => void
  let originalStdoutWrite: typeof process.stdout.write
  let originalStderrWrite: typeof process.stderr.write
  const originalEnv = process.env.REDNOTE_MCP_LOG_RAW_STDIO

  beforeAll(() => {
    originalStdoutWrite = process.stdout.write
    originalStderrWrite = process.stderr.write
  })

  afterEach(() => {
    if (cleanup) cleanup()
    process.stdout.write = originalStdoutWrite
    process.stderr.write = originalStderrWrite
    if (originalEnv === undefined) {
      delete process.env.REDNOTE_MCP_LOG_RAW_STDIO
    } else {
      process.env.REDNOTE_MCP_LOG_RAW_STDIO = originalEnv
    }
  })

  it('does not patch stdio by default', () => {
    const writeBefore = process.stdout.write
    cleanup = createStdioLogger('/tmp/test.log')
    expect(process.stdout.write).toBe(writeBefore)
  })

  it('replaces process.stdout.write when explicitly enabled', () => {
    process.env.REDNOTE_MCP_LOG_RAW_STDIO = '1'
    const writeBefore = process.stdout.write
    cleanup = createStdioLogger('/tmp/test.log')
    expect(process.stdout.write).not.toBe(writeBefore)
  })

  it('replaces process.stderr.write when explicitly enabled', () => {
    process.env.REDNOTE_MCP_LOG_RAW_STDIO = '1'
    const writeBefore = process.stderr.write
    cleanup = createStdioLogger('/tmp/test.log')
    expect(process.stderr.write).not.toBe(writeBefore)
  })

  it('restores process.stdout.write when cleanup is called after opt-in', () => {
    process.env.REDNOTE_MCP_LOG_RAW_STDIO = '1'
    cleanup = createStdioLogger('/tmp/test.log')
    const patchedWrite = process.stdout.write
    cleanup()
    expect(process.stdout.write).not.toBe(patchedWrite)
  })

  it('restores process.stderr.write when cleanup is called after opt-in', () => {
    process.env.REDNOTE_MCP_LOG_RAW_STDIO = '1'
    cleanup = createStdioLogger('/tmp/test.log')
    const patchedWrite = process.stderr.write
    cleanup()
    expect(process.stderr.write).not.toBe(patchedWrite)
  })
})
