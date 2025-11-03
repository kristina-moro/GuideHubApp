
export function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined
}

export function hasValue<T>(
  value: T | null | undefined | '' | number
): value is Exclude<T, null | undefined | ''> {
  if (!isDefined(value)) return false
  if (typeof value === 'string' && (value.trim() === '' || value === 'null' || value === 'undefined')) return false
  if (typeof value === 'number' && isNaN(value)) return false
  return true
}

/* ******************************************** */

export function getPatchData<T extends object>(original: T, updated: T): Partial<Record<keyof T, T[keyof T] | null>> {
  const patchData: Partial<Record<keyof T, T[keyof T] | null>> = {}

  for (const key in updated) {
    const newValue = updated[key]
    const originalValue = original[key]

    const isChanged =
      newValue !== originalValue ||
      (originalValue !== undefined && newValue === undefined) ||
      (originalValue === undefined && newValue !== undefined)

    if (isChanged) {
      patchData[key] = newValue === undefined ? null : newValue
    }
  }

  return patchData
}
