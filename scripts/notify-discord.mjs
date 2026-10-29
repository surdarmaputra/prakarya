#!/usr/bin/env node
// Posts one deployment notification to the Discord webhook in DISCORD_WEBHOOK_URL.
// Usage: node scripts/notify-discord.mjs <started|success|failure|cancelled> <title> [url]
const STATUS = {
  started: { color: 0x3498db, text: 'Deployment started for' },
  success: { color: 0x2ecc71, text: 'Deployment SUCCESS for' },
  failure: { color: 0xe74c3c, text: 'Deployment FAILED for' },
  cancelled: { color: 0xe67e22, text: 'Deployment CANCELLED for' },
}

function payload(status, title, url, env) {
  const { color, text } = STATUS[status]
  const description =
    status === 'success' && url ? `${text} ${title}. Visit ${url}` : `${text} ${title}`
  return {
    embeds: [
      {
        title: 'Prakarya',
        description,
        color,
        url: url || undefined,
        timestamp: new Date().toISOString(),
        fields: contextFields(env),
      },
    ],
  }
}

function contextFields(env) {
  const fields = []
  if (env.GITHUB_SHA) {
    const branch = env.GITHUB_REF_NAME ? ` on ${env.GITHUB_REF_NAME}` : ''
    fields.push({ name: 'Commit', value: `${env.GITHUB_SHA.slice(0, 7)}${branch}`, inline: true })
  }
  if (env.GITHUB_REPOSITORY && env.GITHUB_RUN_ID) {
    const run = env.GITHUB_RUN_NUMBER ?? env.GITHUB_RUN_ID
    const href = `https://github.com/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}`
    fields.push({ name: 'Run', value: `[#${run}](${href})`, inline: true })
  }
  return fields
}

const [status, title, url] = process.argv.slice(2)
if (!STATUS[status] || !title) {
  console.error('usage: node scripts/notify-discord.mjs <started|success|failure|cancelled> <title> [url]')
  process.exit(1)
}

const webhookUrl = process.env.DISCORD_WEBHOOK_URL
if (!webhookUrl) {
  console.log('DISCORD_WEBHOOK_URL is not set; skipping the Discord notification.')
  process.exit(0)
}

const response = await fetch(webhookUrl, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(payload(status, title, url, process.env)),
})

if (!response.ok) {
  console.error(`Discord webhook answered ${response.status}: ${(await response.text()).slice(0, 200)}`)
  process.exit(1)
}
console.log(`Discord notified: ${status} ${title}`)
