import { create } from 'zustand'
import loginService from '../services/login'
import blogService from '../services/blogs'
import persistentUser from '../services/persistentUser'

const useUserStore = create(set => ({
  user: null,
  actions: {
    initialize: () => {
      const user = persistentUser.getUser()
      if (user) {
        blogService.setToken(user.token)
        set({ user })
      }
    },
    login: async credentials => {
      const user = await loginService.login(credentials)
      persistentUser.saveUser(user)
      blogService.setToken(user.token)
      set({ user })
    },
    logout: () => {
      persistentUser.removeUser()
      set({ user: null })
    }
  }
}))

export const useUser = () => useUserStore(state => state.user)
export const useUserActions = () => useUserStore(state => state.actions)
