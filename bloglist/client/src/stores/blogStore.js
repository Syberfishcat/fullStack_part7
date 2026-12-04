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
    },
    likeBlog: async blog => {
      const updatedBlog = await blogService.modify(blog.id, {
        ...blog,
        likes: blog.likes + 1,
        user: blog.user.id
      })
      set(state => ({
        blogs: state.blogs.map(item =>
          item.id === blog.id ? { ...item, ...updatedBlog } : item
        )
      }))
    },
    deleteBlog: async blog => {
      await blogService.deleteBlog(blog.id)
      set(state => ({
        blogs: state.blogs.filter(item => item.id !== blog.id)
      }))
    },
    addComment: async (blog, comment) => {
      const updatedBlog = await blogService.addComment(blog.id, comment)
      set(state => ({
        blogs: state.blogs.map(item =>
          item.id === blog.id ? updatedBlog : item
        )
      }))
    }
  }
}))

export const useBlogs = () => useBlogStore(state => state.blogs)
export const useBlogActions = () => useBlogStore(state => state.actions)
