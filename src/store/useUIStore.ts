import { create } from 'zustand'
import { menuFxFromEnv, type CloseFx, type OpenFx } from '../config/menuFx'
import type { RoleId } from '../data/portfolio'

interface UIState {
  menuOpen: boolean
  roleOrbitOpen: boolean
  activeRole: RoleId
  /** menu animations: from .env, switchable at runtime by the dev-only picker */
  openFx: OpenFx
  closeFx: CloseFx
  setMenuOpen: (open: boolean) => void
  toggleMenu: () => void
  setRoleOrbitOpen: (open: boolean) => void
  setActiveRole: (id: RoleId) => void
  setMenuFx: (fx: { open?: OpenFx; close?: CloseFx }) => void
}

export const useUIStore = create<UIState>((set) => ({
  menuOpen: false,
  roleOrbitOpen: false,
  activeRole: 'fullstack',
  openFx: menuFxFromEnv.open,
  closeFx: menuFxFromEnv.close,
  setMenuOpen: (open) => set(open ? { menuOpen: true } : { menuOpen: false, roleOrbitOpen: false }),
  toggleMenu: () => set((s) => (s.menuOpen ? { menuOpen: false, roleOrbitOpen: false } : { menuOpen: true })),
  setRoleOrbitOpen: (open) => set({ roleOrbitOpen: open }),
  setActiveRole: (id) => set({ activeRole: id }),
  setMenuFx: ({ open, close }) => set((s) => ({ openFx: open ?? s.openFx, closeFx: close ?? s.closeFx })),
}))
