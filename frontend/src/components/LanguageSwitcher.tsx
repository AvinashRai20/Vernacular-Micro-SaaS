import { useTranslation } from 'react-i18next'
import i18n from '../i18n'

export default function LanguageSwitcher() {
  const { t } = useTranslation()

  return (
    <label className="text-sm flex items-center gap-2">
      <span className="text-gray-600">{t('language')}</span>
      <select
        className="border rounded px-2 py-1 text-sm bg-white"
        defaultValue={i18n.language}
        onChange={(e) => i18n.changeLanguage(e.target.value)}
      >
        <option value="en">English</option>
        <option value="hi">हिन्दी</option>
      </select>
    </label>
  )
}

