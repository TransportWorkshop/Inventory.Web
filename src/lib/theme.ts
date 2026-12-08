export const themeStorageKey = 'theme'
export const darkSchemeQuery = '(prefers-color-scheme: dark)'

export const themeScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem("${themeStorageKey}");var dark=t==="dark"||(t!=="light"&&matchMedia("${darkSchemeQuery}").matches);d.setAttribute("data-theme",dark?"dark":"light")}catch(e){d.setAttribute("data-theme","light")}})()`
