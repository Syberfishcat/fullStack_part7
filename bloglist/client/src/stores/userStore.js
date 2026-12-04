import { create } from 'zustand'
import loginService from '../services/login'
import blogService from '../services/blogs'

const STORAGE_KEY = 'loginedUser'

const useUserStore = create(set => ({
  user: null,
  actions: {
    initialize: () => {
      const loggedUserJSON = window.localStorage.getItem(STORAGE_KEY)
      if (loggedUserJSON) {
        const user = JSON.parse(loggedUserJSON)
        blogService.setToken(user.token)
        set({ user })
      }
    },
    login: async credentials => {
      const user = await loginService.login(credentials)
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
      blogService.setToken(user.token)
      set({ user })
    },
    logout: () => {
      window.localStorage.removeItem(STORAGE_KEY)
      set({ user: null })
    }
  }
}))

export const useUser = () => useUserStore(state => state.user)
export const useUserActions = () => useUserStore(state => state.actions)
