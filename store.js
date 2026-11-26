#!/usr/bin/env node

import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs'
import path from 'node:path'
import process from 'node:process'

if (existsSync('.env')) {
  process.loadEnvFile('.env')
}

const required = [
  'CWS_PUBLISHER_ID',
  'CWS_ITEM_ID',
  'CWS_CLIENT_ID',
  'CWS_CLIENT_SECRET',
  'CWS_REFRESH_TOKEN',
]
const missing = required.filter((key) => !process.env[key])
if (missing.length > 0) {
  console.error(`Fehlende Werte in .env: ${missing.join(', ')}`)
  console.error('Vorlage: .env.example, Anleitung: README, Abschnitt "Release"')
  process.exit(1)
}

const {CWS_PUBLISHER_ID, CWS_ITEM_ID} = process.env
const itemPath = `publishers/${CWS_PUBLISHER_ID}/items/${CWS_ITEM_ID}`
const apiBase = 'https://chromewebstore.googleapis.com'

async function getAccessToken() {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams([
      ['grant_type', 'refresh_token'],
      ['client_id', process.env.CWS_CLIENT_ID],
      ['client_secret', process.env.CWS_CLIENT_SECRET],
      ['refresh_token', process.env.CWS_REFRESH_TOKEN],
    ]),
  })
  const body = await response.json()
  if (!response.ok) {
    throw new Error(`Token-Abruf fehlgeschlagen: ${JSON.stringify(body)}`)
  }

  return body.access_token
}

async function call(token, method, url, body) {
  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(typeof body === 'string' && {'Content-Type': 'application/json'}),
    },
    body,
  })
  const text = await response.text()
  const json = text ? JSON.parse(text) : {}
  if (!response.ok) {
    throw new Error(`${method} ${url} -> ${response.status}: ${text}`)
  }

  return json
}

function fetchStatus(token) {
  return call(token, 'GET', `${apiBase}/v2/${itemPath}:fetchStatus`)
}

function describe(revision) {
  if (!revision) {
    return 'keine'
  }

  const versions = (revision.distributionChannels ?? [])
    .map((channel) => `${channel.crxVersion} (${channel.deployPercentage}%)`)
    .join(', ')
  return `${revision.state}${versions ? `, ${versions}` : ''}`
}

function printStatus(status) {
  console.log(`Veröffentlicht: ${describe(status.publishedItemRevisionStatus)}`)
  console.log(`Eingereicht:    ${describe(status.submittedItemRevisionStatus)}`)
  if (status.lastAsyncUploadState) {
    console.log(`Letzter Upload: ${status.lastAsyncUploadState}`)
  }

  if (status.takenDown) {
    console.log('Achtung: Erweiterung wurde entfernt (takenDown)')
  }

  if (status.warned) {
    console.log('Achtung: Verwarnung im Dashboard (warned)')
  }
}

function latestChromeZip(version) {
  const suffix = `_v${version}_chrome_monzonline-inserter`
  const zips = readdirSync('releases')
    .filter((name) => name.includes(suffix) && name.endsWith('.zip'))
    .map((name) => path.join('releases', name))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)
  if (zips.length === 0) {
    throw new Error(
      `Keine Zip für v${version} in releases/. Erst "npm run zip".`,
    )
  }

  return zips[0]
}

async function waitForUpload(token) {
  for (let attempt = 0; attempt < 30; attempt++) {
    const status = await fetchStatus(token)
    if (status.lastAsyncUploadState !== 'IN_PROGRESS') {
      return status.lastAsyncUploadState
    }

    await new Promise((resolve) => {
      setTimeout(resolve, 2000)
    })
  }

  throw new Error('Upload hängt seit 60 Sekunden auf IN_PROGRESS')
}

async function publish(token) {
  const {version} = JSON.parse(readFileSync('package.json', 'utf8'))
  const status = await fetchStatus(token)
  const submitted = status.submittedItemRevisionStatus
  const live = status.publishedItemRevisionStatus?.distributionChannels ?? []

  if (live.some((channel) => channel.crxVersion === version)) {
    console.log(`v${version} ist schon veröffentlicht. Erst Version erhöhen.`)
    return
  }

  if (
    submitted?.state === 'PENDING_REVIEW' &&
    submitted.distributionChannels?.some((c) => c.crxVersion === version)
  ) {
    console.log(`v${version} ist schon in Prüfung. Nichts zu tun.`)
    return
  }

  const zip = latestChromeZip(version)
  console.log(`Lade ${zip} hoch ...`)
  const upload = await call(
    token,
    'POST',
    `${apiBase}/upload/v2/${itemPath}:upload`,
    readFileSync(zip),
  )
  let uploadState = upload.uploadState
  if (uploadState === 'IN_PROGRESS') {
    uploadState = await waitForUpload(token)
  }

  if (uploadState !== 'SUCCEEDED') {
    throw new Error(`Upload fehlgeschlagen: ${uploadState}`)
  }

  console.log('Reiche zur Prüfung ein ...')
  const result = await call(
    token,
    'POST',
    `${apiBase}/v2/${itemPath}:publish`,
    JSON.stringify({publishType: 'DEFAULT_PUBLISH'}),
  )
  console.log(`Status: ${result.state}`)
  if (result.warningInfo) {
    console.log(`Warnungen: ${JSON.stringify(result.warningInfo)}`)
  }
}

const command = process.argv[2]
const token = await getAccessToken()

if (command === 'status') {
  printStatus(await fetchStatus(token))
} else if (command === 'publish') {
  await publish(token)
} else {
  console.error('Aufruf: node store.js status|publish')
  process.exit(1)
}
