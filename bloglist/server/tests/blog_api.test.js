const { test, after, describe, beforeEach } = require('node:test')
const supertest = require('supertest')
const assert = require('node:assert')
const mongoose = require('mongoose')
const listHelper = require('../utils/list_helper')
const app = require('../app')
const helper = require('./test_helper')
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})
  await Blog.insertMany(helper.initialBlogs)
})

describe('blog api test', () => {
  test('blogs are returned as json', async () => {
    await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)
  })
  
  test('all blogs are returned', async () => {
    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, helper.initialBlogs.length)
  })
  
  test('the unique identifier property of blogs is named id', async () => {
    const response = await api.get('/api/blogs')
  
    response.body.forEach(blog => {
      assert.ok(blog.id)
      assert.strictEqual(blog._id, undefined)
    })
  })

  test('a blog can not be added without token', async () => {
    const newBlog =   {
      title: 'Add blog test',
      author: 'yqs',
      url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
      likes: 5
    }
  
    await api
      .post('/api/blogs')
      .send(newBlog)
      .expect(401)
      .expect('Content-Type', /application\/json/)
  
    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })
  
  describe('when a user is authenticated', () => {
    let user
    let token

    beforeEach(async () => {
      const result = await helper.createTestUser()
      const loginResponse = await api
        .post('/api/login')
        .send({
          username: result.user.username,
          password: result.password
        })
        .expect(200)
      
      user = result.user
      token = loginResponse.body.token
    })
    
    test('a blog can be added', async () => {
      const newBlog =   {
        title: 'Add blog test',
        author: 'yqs',
        url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
        likes: 5
      }
    
      await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(201)
        .expect('Content-Type', /application\/json/)
    
      const blogsAtEnd = await helper.blogsInDb()
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)
    
      const titles = blogsAtEnd.map(blog => blog.title)
      assert(titles.includes('Add blog test'))
    })

    test('default likes can be added', async () => {
      const newBlog =   {
        title: 'Add blog test',
        author: 'yqs',
        url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
      }
    
      const response = await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(201)
        .expect('Content-Type', /application\/json/)
    
      assert.strictEqual(response.body.likes, 0)
    })

    test('title or url missing responds 400 code', async () => {
      const newBlog1 =   {
        author: 'yqs',
        url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
        likes: 5
      }
      const newBlog2 =   {
        title: 'Add blog test',
        author: 'yqs',
        likes: 5
      }
      await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog1)
        .expect(400)
    
      await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog2)
        .expect(400)
      
      const blogsAtEnd = await helper.blogsInDb()
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
    })

    test('deletion of a blog with valid id', async () => {
      const blog = await Blog.create({
        title: 'Test deletion',
        author: 'Test',
        url: 'https://example.com',
        user: user._id
      })
      const blogsAtInitial = await helper.blogsInDb()

      await api
        .delete(`/api/blogs/${blog.id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(204)
      
      const blogsAtEnd = await helper.blogsInDb()
      assert.strictEqual(blogsAtEnd.length, blogsAtInitial.length - 1)
  
      const ids = blogsAtEnd.map(blog => blog.id)
      assert(!ids.includes(blog.id))
    })
  })

  test('modify likes number of a blog', async () => {
    const blogsAtInitial = await helper.blogsInDb()
    const blog = blogsAtInitial[0]
    const initialLikes = blog.likes
    
    blog.likes += 1
    await api
        .put(`/api/blogs/${blog.id}`)
        .send(blog)
        .expect(200)
        .expect('Content-Type', /application\/json/)

    const updatedBlog = await Blog.findById(blog.id)
    
    assert.strictEqual(initialLikes + 1, updatedBlog.likes)
  })
})

test('dummy returns one', () => {
  const result = listHelper.dummy([])
  assert.strictEqual(result, 1)
})

describe('total likes', () => {
  test('of empty list is zero', () => {
    const result = listHelper.totalLikes([])
    assert.strictEqual(result, 0)
  })

  test('when list has only one blog, equals the likes of that', () => {
    const result = listHelper.totalLikes(helper.listWithOneBlog)
    assert.strictEqual(result, 5)
  })

  test('of a bigger list is calculated right', () => {
    const result = listHelper.totalLikes(helper.initialBlogs)
    assert.strictEqual(result, 36)
  })
})

describe('favorite blog', () => {
  test('of empty list is {}', () => {
    const result = listHelper.favoriteBlog([])
    assert.deepStrictEqual(result, {})
  }) 

  test('of a list has only one blog, equals the only blog', () => {
    const result = listHelper.favoriteBlog(helper.listWithOneBlog)
    assert.deepStrictEqual(result, helper.listWithOneBlog[0])
  })

  test('of a bigger lis is caclulated right', () => {
    const result = listHelper.favoriteBlog(helper.initialBlogs)
    assert.deepStrictEqual(result, helper.initialBlogs[2])
  })
})

describe('author with most blogs', () => {
  test('of empty list is {}', () => {
    const result = listHelper.mostBlogs([])
    assert.deepStrictEqual(result, {})
  })

  test('when list has only one blog, returns its author and one blog', () => {
    const result = listHelper.mostBlogs(helper.listWithOneBlog)
    assert.deepStrictEqual(result, {
      author: 'Edsger W. Dijkstra',
      blogs: 1
    })
  })

  test('of a bigger list is calculated right', () => {
    const result = listHelper.mostBlogs(helper.initialBlogs)
    assert.deepStrictEqual(result, {
      author: 'Robert C. Martin',
      blogs: 3
    })
  })
})

describe('author with most likes', () => {
  test('of empty list is {}', () => {
    const result = listHelper.mostLikes([])
    assert.deepStrictEqual(result, {})
  })

  test('when list has only one blog, returns its author and likes', () => {
    const result = listHelper.mostLikes(helper.listWithOneBlog)
    assert.deepStrictEqual(result, {
      author: 'Edsger W. Dijkstra',
      likes: 5
    })
  })

  test('of a bigger list is calculated right', () => {
    const result = listHelper.mostLikes(helper.initialBlogs)
    assert.deepStrictEqual(result, {
      author: 'Edsger W. Dijkstra',
      likes: 17
    })
  })
})

after(async () => {
  await mongoose.connection.close()
})
