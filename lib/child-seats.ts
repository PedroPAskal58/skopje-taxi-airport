export const MAX_CHILD_SEATS = 3
export const MAX_CHILD_AGE = 12

export const CHILD_AGES = Array.from({ length: MAX_CHILD_AGE + 1 }, (_, age) => age)

export function childAgeLabel(age: number) {
  if (age === 0) return 'Under 1 year'
  return age === 1 ? '1 year' : `${age} years`
}

// A starting point for the driver; the child's size decides the final seat.
export function suggestedSeatType(age: number) {
  if (age === 0) return 'baby seat, rear-facing'
  return age <= 3 ? 'toddler seat' : 'booster seat'
}

// Child seats are stored as comma-separated ages, e.g. "0,3" (0 means under 1 year).
export function parseChildSeats(value: string | null | undefined) {
  return (value ?? '')
    .split(',')
    .filter(Boolean)
    .map(Number)
    .filter(age => Number.isInteger(age) && age >= 0 && age <= MAX_CHILD_AGE)
}

export function describeChildSeats(value: string | null | undefined) {
  const ages = parseChildSeats(value)
  if (!ages.length) return ''
  const list = ages.map(age => childAgeLabel(age).toLowerCase()).join(', ')
  return `${ages.length} ${ages.length === 1 ? 'seat' : 'seats'} (${list})`
}
