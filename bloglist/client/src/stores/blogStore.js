import { create } from 'zustand'
import blogService from '../services/blogs'

const sortByLikes = blogs => [...blogs].sort((a, b) => b.likes - a.likes)

const useBlogStore = create(set => ({
  blogs: [],
  actions: {
    initialize: async () => {
      const blogs = await blogService.getAll()
      set({ blogs: sortByLikes(blogs) })
    },
    createBlog: async newBlog => {
      const createdBlog = await blogService.create(newBlog)
      set(state => ({ blogs: state.blogs.concat(createdBlog) }))
      return createdBlog
    }
  }
}))

export const useBlogs = () => useBlogStore(state => state.blogs)
export const useBlogActions = () => useBlogStore(state => state.actions)
