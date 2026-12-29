import { createContext, useContext } from 'react'

/** Opens the Ask PoLiteracy panel, with a question filled in when one is given. */
export const AskContext = createContext<(question?: string) => void>(() => {})
export const useAsk = () => useContext(AskContext)
