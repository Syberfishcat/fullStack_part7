const blogsRouter = require('express').Router()
const User = require('../models/user')
const Blog = require('../models/blog')
const userExtractor = require('../utils/middleware').userExtractor

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog
    .find({})
    .populate('user', {username: 1, name: 1})

  response.json(blogs)
})

blogsRouter.post('/', userExtractor, async (request, response) => {
  const user = request.user
  const body = request.body
  const blog = new Blog({
    title: body.title,
    author: body.author,
    url: body.url,
    likes: body.likes,
    user: user._id
  })
  const savedBlog = await blog.save()

  user.blogs = user.blogs.concat(savedBlog._id)
  await user.save()
  await savedBlog.populate('user', { username: 1, name: 1 })
  
  response.status(201).json(savedBlog)
})

blogsRouter.delete('/:id', userExtractor, async (request, response) => {
  const user = request.user
  const blog = await Blog.findById(request.params.id)

  if(!blog) {
    return response.status(400).json({ error: 'blogId invalid' })
  }

  if(blog.user.toString() !== user._id.toString() ) {
    return response.status(401).json({ error: 'token mismatch' })
  }

  await Blog.findByIdAndDelete(request.params.id)

  response.status(204).end()
})

blogsRouter.put('/:id', async (request, response) => {
  const { title, url, author, likes} = request.body
  const blog = await Blog.findById(request.params.id)

  if(blog) {
    blog.title = title
    blog.author = author
    blog.url = url
    blog.likes = likes

    const updatedBlog = await blog.save()
    await updatedBlog.populate('user', {
      username: 1,
      name: 1
    })
    response.json(updatedBlog)
  }else {
    response.status(404).end()
  }
})

blogsRouter.post('/:id/comments', async (request, response) => {
  const { comment } = request.body
  const blog = await Blog.findById(request.params.id)

  if(!blog) {
    return response.status(404).end()
  }
  if(!comment) {
    return response.status(400).json({ error: 'comment missing' })
  }

  blog.comments = blog.comments.concat(comment)
  const savedBlog = await blog.save()
  await savedBlog.populate('user', { username: 1, name: 1})

  response.status(201).json(savedBlog)
})

module.exports = blogsRouter