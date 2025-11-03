
export const LanguageEnum = {
    EN: "English",
    RU: "Русский",
    FR: "Français"

} as const;


export type LanguageCode = keyof typeof LanguageEnum
export type LanguageName = typeof LanguageEnum[LanguageCode]

export const LanguageUtils = {
  getName(code: string): string | undefined {
    return LanguageEnum[code as keyof typeof LanguageEnum]
  },

  getCode(name: string): string | null {
    var entry = Object.entries(LanguageEnum).find(([_, v]) => v === name)?.[0]
    if (!entry) { return null }
    return entry.valueOf()
  },

  getAll(): { value: LanguageCode; text: LanguageName }[] {
    return Object.entries(LanguageEnum).map(([value, text]) => ({
      value: value as LanguageCode,
      text: text as LanguageName,
    }))
  },
}



