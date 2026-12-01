import * as chronicles from './chronicles'

/** What a link tells of the campaign it is in: the same for everyone who follows it */
const CAMPAIGN = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'utm_source_platform',
  'utm_creative_format',
  'utm_marketing_tactic',
  'gad_source',
  'gad_campaignid',
  'gbraid',
  'wbraid',
  'srsltid',
] as const

/** What identifies one click on an ad, which is kept only where `ads` is granted */
const CLICK = ['gclid', 'gclsrc', 'dclid', 'fbclid', 'ttclid', 'msclkid'] as const

/** A value longer than any a campaign sets is not one */
const LENGTH = 512

let click: Record<string, string> | null = null
let ads = false

/**
 * The page the app started on: `landed` with what its link tells of the campaign, and the ad click
 * it came from, which `ad_click` tells once `ads` is granted.
 *
 * @param url - The URL the app started on.
 */
export function land(url: URL): void {
  const campaign = parameters(url, CAMPAIGN)

  if (campaign !== null) chronicles.encounter('landed', campaign)

  click = parameters(url, CLICK)
  tell()
}

/**
 * Whether `ads` is granted: the ad click the app started on is told once it is.
 *
 * @param granted - Whether `ads` is granted.
 */
export function consent(granted: boolean): void {
  ads = granted
  tell()
}

function tell(): void {
  if (!ads || click === null) return

  chronicles.encounter('ad_click', click)
  click = null
}

function parameters(url: URL, names: readonly string[]): Record<string, string> | null {
  const found = names
    .map((name) => [name, url.searchParams.get(name)] as const)
    .filter((entry): entry is readonly [string, string] => entry[1] !== null && entry[1] !== '' && entry[1].length <= LENGTH)

  return found.length === 0 ? null : Object.fromEntries(found)
}
