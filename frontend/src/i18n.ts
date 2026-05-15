import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  en: {
    translation: {
      appName: 'Vernacular Micro-SaaS',
      login: 'Login',
      signup: 'Sign up',
      dashboard: 'Dashboard',
      language: 'Language',
      email: 'Email',
      password: 'Password',
      logout: 'Logout'
    }
  },
  hi: {
    translation: {
      appName: 'वर्नाक्युलर माइक्रो-सास',
      login: 'लॉगिन',
      signup: 'साइन अप',
      dashboard: 'डैशबोर्ड',
      language: 'भाषा',
      email: 'ईमेल',
      password: 'पासवर्ड',
      logout: 'लॉगआउट'
    }
  }
} as const

void i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false
  }
})

export default i18n

