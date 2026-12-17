import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react'
import { Icon } from './icons'

const en = {
  title: 'Scripture for this moment',
  language: 'Language',
  light: 'Light mode',
  dark: 'Dark mode',
  Home: 'Home',
  Explore: 'Explore',
  Conversations: 'Conversations',
  Saved: 'Saved',
  heading: 'What’s on your',
  heart: 'heart?',
  intro: 'Share a feeling or situation and find scripture for this moment.',
  describe: 'Describe how you feel',
  placeholder: 'I’ve been feeling…',
  privacy: 'Your privacy',
  find: 'Find scripture',
  Anxious: 'Anxious',
  Grateful: 'Grateful',
  Lost: 'Lost',
  Lonely: 'Lonely',
  Tired: 'Tired',
  More: 'More',
  feelings: [
    'Overwhelmed',
    'Joyful',
    'Angry',
    'Sad',
    'Afraid',
    'Guilty',
    'Peaceful',
    'Discouraged',
    'Hopeful',
    'Numb',
    'Uncertain',
    'Restless',
  ],
  moodPrompt: (m: string) => 'I feel ' + m.toLowerCase() + '.',
  topics: [
    'Peace',
    'Hope',
    'Strength',
    'Guidance',
    'Love',
    'Forgiveness',
    'Faith',
    'Grief',
    'Patience',
    'Joy',
    'Courage',
    'Wisdom',
  ],
  topicPrompt: (topic: string) =>
    'I want to explore ' + topic.toLowerCase() + ' in scripture.',
  byTopic: 'Explore by topic',
  all: 'View all',
  how: 'How are you feeling?',
  retry: 'Try again',
  finding: 'Finding scripture…',
  privacyAI:
    'When you look for Scripture or use chat, Selah shares your words with an external AI service. Leave out names and identifying details.',
  privacyLocal:
    'Selah automatically saves your opening message, readings and completed exchanges in this browser. Anyone using this browser profile can see them. Delete chats in Conversations and bookmarks in Saved.',
  historyNote:
    'Saved automatically in this browser. Anyone using it can read them.',
  empty: 'No conversations yet.',
  start: 'Start a conversation',
  remove: 'Delete conversation',
  savedVerses: 'Saved verses',
  bookmark: 'Bookmark a verse to keep it on this device.',
  storage: 'Browser storage is unavailable. Enable storage to save verses.',
  historyError: 'Conversation history is unavailable in this browser.',
  saveError:
    'This conversation couldn’t be saved. Check browser storage or free up space.',
  deleteError: 'Couldn’t delete this conversation. Check browser storage.',
  confirm: 'Delete this conversation and all its replies from this browser?',
  chat: 'Conversation with Selah',
  close: 'Close',
  reflecting: 'Reflecting…',
  ask: 'Ask about this verse',
  askAbout: 'Ask about',
  send: 'Send',
  verify: 'AI can misquote Scripture. Check the linked passage.',
  less: 'Show less',
  deeper: 'Read deeper',
  save: 'Save',
  unsave: 'Unsave',
  previous: 'Previous verse',
  next: 'Next verse',
  unavailable:
    'Reflections and chat are unavailable right now. Please try again later.',
  failed: 'We couldn’t complete your request. Please try again.',
}
const pt: typeof en = {
  title: 'Uma passagem bíblica para este momento',
  language: 'Idioma',
  light: 'Modo claro',
  dark: 'Modo escuro',
  Home: 'Início',
  Explore: 'Explorar',
  Conversations: 'Conversas',
  Saved: 'Guardados',
  heading: 'O que te vai no',
  heart: 'coração?',
  intro:
    'Partilha o que sentes ou o que estás a viver e encontra uma passagem bíblica para este momento.',
  describe: 'Descreve o que sentes',
  placeholder: 'Ultimamente, tenho sentido…',
  privacy: 'Privacidade',
  find: 'Procurar versículos',
  Anxious: 'Ansiedade',
  Grateful: 'Gratidão',
  Lost: 'Desorientação',
  Lonely: 'Solidão',
  Tired: 'Cansaço',
  More: 'Mais',
  feelings: [
    'Sobrecarga',
    'Alegria',
    'Raiva',
    'Tristeza',
    'Medo',
    'Culpa',
    'Paz',
    'Desânimo',
    'Esperança',
    'Apatia',
    'Incerteza',
    'Inquietação',
  ],
  moodPrompt: (m) => 'O que sinto neste momento é ' + m.toLowerCase() + '.',
  topics: [
    'Paz',
    'Esperança',
    'Força',
    'Orientação',
    'Amor',
    'Perdão',
    'Fé',
    'Luto',
    'Paciência',
    'Alegria',
    'Coragem',
    'Sabedoria',
  ],
  topicPrompt: (topic) => 'Quero explorar o tema «' + topic + '» na Bíblia.',
  byTopic: 'Explorar por tema',
  all: 'Ver todos',
  how: 'Como te sentes?',
  retry: 'Tentar de novo',
  finding: 'A procurar versículos…',
  privacyAI:
    'Quando procuras uma passagem bíblica ou usas a conversa, a Selah envia o que escreves a um serviço externo de inteligência artificial. Evita incluir nomes ou outros dados que permitam identificar alguém.',
  privacyLocal:
    'A Selah guarda automaticamente a tua mensagem inicial, as leituras e as trocas de mensagens concluídas neste navegador. Quem usar este perfil do navegador pode ver tudo o que ficou guardado. Podes apagar conversas em Conversas e retirar versículos dos Guardados.',
  historyNote:
    'As conversas ficam guardadas automaticamente neste navegador. Qualquer pessoa que o use pode lê-las.',
  empty: 'Ainda não tens conversas.',
  start: 'Iniciar uma conversa',
  remove: 'Apagar conversa',
  savedVerses: 'Versículos guardados',
  bookmark: 'Guarda um versículo para o poderes reler neste dispositivo.',
  storage: 'Ativa o armazenamento no navegador para guardar versículos.',
  historyError: 'O histórico de conversas não está disponível neste navegador.',
  saveError:
    'Não foi possível guardar a conversa. Verifica as definições de armazenamento do navegador ou liberta espaço.',
  deleteError:
    'Não foi possível apagar a conversa. Verifica as definições de armazenamento do navegador.',
  confirm: 'Queres apagar esta conversa e todas as respostas deste navegador?',
  chat: 'Conversa com a Selah',
  close: 'Fechar',
  reflecting: 'A refletir…',
  ask: 'Faz uma pergunta sobre este versículo',
  askAbout: 'Pergunta sobre',
  send: 'Enviar',
  verify:
    'A IA pode citar a Bíblia incorretamente. Confirma a passagem na ligação acima.',
  less: 'Mostrar menos',
  deeper: 'Aprofundar',
  save: 'Guardar',
  unsave: 'Retirar dos guardados',
  previous: 'Versículo anterior',
  next: 'Versículo seguinte',
  unavailable:
    'As reflexões e as conversas estão indisponíveis de momento. Tenta mais tarde.',
  failed: 'Não foi possível concluir o pedido. Tenta de novo.',
}

export const translations = { en, 'pt-PT': pt }
export type Locale = keyof typeof translations
const Language = createContext<{
  locale: Locale
  setLocale: (language: Locale) => void
}>({ locale: 'en', setLocale: () => {} })
export function useLanguage() {
  const { locale, setLocale } = useContext(Language)
  return { locale, setLocale, copy: translations[locale] }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() => {
    try {
      return localStorage.getItem('selah.language') === 'pt-PT' ? 'pt-PT' : 'en'
    } catch {
      return 'en'
    }
  })
  useEffect(() => {
    document.documentElement.lang = locale
    document.title = 'Selah · ' + translations[locale].title
    try {
      localStorage.setItem('selah.language', locale)
    } catch {
      /* Session only when storage is disabled. */
    }
  }, [locale])
  return (
    <Language.Provider value={{ locale, setLocale }}>
      {children}
    </Language.Provider>
  )
}

export function LanguageButton() {
  const { locale, setLocale, copy } = useLanguage()
  return (
    <label className="language" title={copy.language}>
      <Icon name="Globe" />
      {locale.slice(0, 2).toUpperCase()}
      <select
        aria-label={copy.language}
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
      >
        <option lang="en" value="en">
          English
        </option>
        <option lang="pt-PT" value="pt-PT">
          Português (Portugal)
        </option>
      </select>
    </label>
  )
}
