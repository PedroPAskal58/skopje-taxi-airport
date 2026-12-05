function skopjeDate(now: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Skopje',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(now)
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  return { year: value('year'), month: value('month'), day: value('day') }
}

/** "Winter 2026/27". From July the label moves on to the coming winter. */
export function skiSeasonLabel(now = new Date()) {
  const { year, month } = skopjeDate(now)
  const start = month >= 7 ? year : year - 1
  return `Winter ${start}/${String((start + 1) % 100).padStart(2, '0')}`
}

/** 1 December to 7 January, which covers Orthodox Christmas. */
export function isChristmasSeason(now = new Date()) {
  const { month, day } = skopjeDate(now)
  return month === 12 || (month === 1 && day <= 7)
}
