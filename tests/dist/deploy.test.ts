import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { resolve } from 'node:path'
import { expect, test } from 'vitest'

const ROOT = resolve(import.meta.dirname, '../..')
const DEPLOY_YML = readFileSync(
  resolve(ROOT, '.github/workflows/deploy.yml'),
  'utf8'
)
const SCRIPT = resolve(ROOT, 'scripts/notify-discord.mjs')

type Webhook = {
  url: string
  posted: string[]
  close: () => Promise<void>
}

// A stand-in for Discord: records each payload and answers with `status`.
async function startWebhook(status = 204): Promise<Webhook> {
  const posted: string[] = []
  const server = createServer((request, response) => {
    let body = ''
    request.on('data', (chunk) => (body += chunk))
    request.on('end', () => {
      posted.push(body)
      response.writeHead(status, { 'content-type': 'text/plain' })
      response.end(status === 204 ? '' : 'boom')
    })
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const { port } = server.address() as AddressInfo
  return {
    url: `http://127.0.0.1:${port}/webhook`,
    posted,
    close: async () => {
      const closed = once(server, 'close')
      server.close()
      await closed
    },
  }
}

async function run(
  args: string[],
  env: Record<string, string> = {}
): Promise<{ code: number | null; stdout: string; stderr: string }> {
  const child = spawn(process.execPath, [SCRIPT, ...args], {
    env: { PATH: process.env.PATH ?? '', ...env },
  })
  let stdout = ''
  let stderr = ''
  child.stdout.on('data', (chunk) => (stdout += chunk))
  child.stderr.on('data', (chunk) => (stderr += chunk))
  const [code] = (await once(child, 'close')) as [number | null]
  return { code, stdout, stderr }
}

test('deploy.yml notifies the Discord channel before and after every deploy', () => {
  // Manual deploys only, so the workflow cannot fire a notification from a fork's push.
  expect(DEPLOY_YML).toMatch(/^on:\n  workflow_dispatch:\n/m)
  expect(DEPLOY_YML).not.toMatch(/^ {2}(push|pull_request|schedule|release):/m)

  const step = (name: string) => {
    const start = DEPLOY_YML.indexOf(`- name: Notify deployment ${name}`)
    expect(start).toBeGreaterThan(-1)
    return DEPLOY_YML.slice(start, DEPLOY_YML.indexOf('DISCORD_WEBHOOK_URL', start))
  }
  const started = DEPLOY_YML.indexOf('- name: Notify deployment started')
  const gate = DEPLOY_YML.indexOf('./scripts/ci.sh')
  const deploy = DEPLOY_YML.indexOf('netlify-cli')
  const succeeded = DEPLOY_YML.indexOf('- name: Notify deployment succeeded')
  const failed = DEPLOY_YML.indexOf('- name: Notify deployment failed')
  const cancelled = DEPLOY_YML.indexOf('- name: Notify deployment cancelled')

  expect(started).toBeLessThan(gate)
  expect(gate).toBeLessThan(deploy)
  expect(deploy).toBeLessThan(succeeded)
  expect(succeeded).toBeLessThan(failed)
  expect(failed).toBeLessThan(cancelled)

  // One guarded step per outcome, and none of them can change the deploy's result.
  for (const [name, condition] of [
    ['started', null],
    ['succeeded', 'success'],
    ['failed', 'failure'],
    ['cancelled', 'cancelled'],
  ] as const) {
    expect(step(name)).toContain('continue-on-error: true')
    if (condition) expect(step(name)).toContain(`if: ${condition}()`)
  }
  expect(DEPLOY_YML.match(/DISCORD_WEBHOOK_URL: \$\{\{ secrets\.DISCORD_WEBHOOK_URL \}\}/g)).toHaveLength(4)
})

test('posts one embed per outcome with its own colour and wording', async () => {
  const cases = [
    ['started', 0x3498db, 'Deployment started for Prakarya Production'],
    ['success', 0x2ecc71, 'Deployment SUCCESS for Prakarya Production. Visit https://brosur-prakarya.netlify.app'],
    ['failure', 0xe74c3c, 'Deployment FAILED for Prakarya Production'],
    ['cancelled', 0xe67e22, 'Deployment CANCELLED for Prakarya Production'],
  ] as const

  const webhook = await startWebhook()
  try {
    for (const [status, color, description] of cases) {
      webhook.posted.length = 0
      const result = await run(
        [status, 'Prakarya Production', 'https://brosur-prakarya.netlify.app'],
        { DISCORD_WEBHOOK_URL: webhook.url }
      )
      expect(result.code).toBe(0)
      expect(webhook.posted).toHaveLength(1)
      const [embed] = JSON.parse(webhook.posted[0]).embeds
      expect(embed.color).toBe(color)
      expect(embed.description).toBe(description)
      expect(embed.url).toBe('https://brosur-prakarya.netlify.app')
    }
  } finally {
    await webhook.close()
  }
})

test('names the commit and the workflow run when Actions provides them', async () => {
  const webhook = await startWebhook()
  try {
    const result = await run(['failure', 'Prakarya Production'], {
      DISCORD_WEBHOOK_URL: webhook.url,
      GITHUB_SHA: 'e1880bb7c9a1f3d2b0c4e5f60718293a4b5c6d7e',
      GITHUB_REF_NAME: 'main',
      GITHUB_REPOSITORY: 'surdarmaputra/prakarya',
      GITHUB_RUN_ID: '42',
      GITHUB_RUN_NUMBER: '17',
    })
    expect(result.code).toBe(0)
    const [embed] = JSON.parse(webhook.posted[0]).embeds
    expect(embed.fields).toEqual([
      { name: 'Commit', value: 'e1880bb on main', inline: true },
      {
        name: 'Run',
        value: '[#17](https://github.com/surdarmaputra/prakarya/actions/runs/42)',
        inline: true,
      },
    ])
  } finally {
    await webhook.close()
  }
})

test('skips quietly without a webhook and fails on a rejected webhook', async () => {
  const skipped = await run(['started', 'Prakarya Production'])
  expect(skipped.code).toBe(0)
  expect(skipped.stdout).toContain('skipping')

  const webhook = await startWebhook(500)
  try {
    const rejected = await run(['success', 'Prakarya Production'], {
      DISCORD_WEBHOOK_URL: webhook.url,
    })
    expect(rejected.code).toBe(1)
    expect(rejected.stderr).toContain('500')
  } finally {
    await webhook.close()
  }
})

test('rejects an unknown status instead of posting it', async () => {
  const result = await run(['deployed', 'Prakarya Production'], {
    DISCORD_WEBHOOK_URL: 'http://127.0.0.1:9/never',
  })
  expect(result.code).toBe(1)
  expect(result.stderr).toContain('usage:')
})
