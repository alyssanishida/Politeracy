/** The phone app and the website share their data and most screens. `vite build --mode app` picks the app. */
export const APP = import.meta.env.MODE.startsWith('app')
