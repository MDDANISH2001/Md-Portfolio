/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Opening animation of the orbit menu: radar | supernova | sonar | liquid */
  readonly VITE_MENU_ANIMATION?: string
  /** Optional closing animation: radar | supernova | blackhole | liquid */
  readonly VITE_MENU_CLOSE_ANIMATION?: string
  /** Set to "false" to hide the animation picker in development */
  readonly VITE_MENU_FX_PICKER?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
