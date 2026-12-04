import { useState, useEffect } from 'react'
import { useNotificationActions } from './stores/notificationStore'
import { useBlogs, useBlogActions } from './stores/blogStore'
import { useUser, useUserActions } from './stores/userStore'
import { Container, AppBar, Toolbar, Typography, Button } from '@mui/material'
import {
  Routes,
  Route,
  Link,
  useNavigate,
  useMatch,
  Navigate
} from 'react-router-dom'
import BlogList from './components/BlogList'
import LoginForm from './components/LoginForm'
import NewBlog from './components/NewBlog'
import Notification from './components/Notification'
import Blog from './components/Blog'
import ErrorBoundary from './components/ErrorBoundary'
import NotFound from './components/NotFound'
import Users from './components/Users'
import User from './components/User'

const App = () => {
  const blogs = useBlogs()
  const { initialize, createBlog, likeBlog, deleteBlog, addComment } =
    useBlogActions()
  const user = useUser()
  const { initialize: initializeUser, login, logout } = useUserActions()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const match = useMatch('/blogs/:id')
  const blog = match ? blogs.find(b => b.id === match.params.id) : null

  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(() => {
    initializeUser()
  }, [initializeUser])

  const { showNotification } = useNotificationActions()

  const handleLogin = async event => {
    event.preventDefault()
    try {
      await login({ username, password })
      setUsername('')
      setPassword('')
      navigate('/')
    } catch {
      showNotification('wrong username or password', 'error')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleCreate = async newBlog => {
    try {
      const createdNewBlog = await createBlog(newBlog)
      navigate('/')

      showNotification(
        `a new blog ${createdNewBlog.title} by ${createdNewBlog.author} added`,
        'success'
      )
    } catch (e) {
      showNotification(e.message, 'error')
    }
  }

  const handleLike = async blog => {
    try {
      await likeBlog(blog)
    } catch (e) {
      showNotification(e.message, 'error')
    }
  }

  const handleDelete = async blog => {
    const confirmed = window.confirm(
      `Remove blog ${blog.title} by ${blog.author}`
    )

    if (!confirmed) {
      return
    }

    try {
      await deleteBlog(blog)
      navigate('/')
    } catch (e) {
      showNotification(e.message, 'error')
    }
  }

  const handleComment = async (blog, comment) => {
    try {
      await addComment(blog, comment)
    } catch (e) {
      showNotification(e.message, 'error')
    }
  }

  return (
    <Container>
      <AppBar position='static'>
        <Toolbar>
          <Typography variant='h6' sx={{ flexGrow: 1 }}>
            Blog App
          </Typography>
          <Button color='inherit' component={Link} to='/'>
            blogs
          </Button>
          <Button color='inherit' component={Link} to='/users'>
            users
          </Button>
          {user ? (
            <>
              <Button color='inherit' component={Link} to='/create'>
                new blog
              </Button>
              <Button color='inherit' onClick={handleLogout}>
                logout
              </Button>
            </>
          ) : (
            <Button color='inherit' component={Link} to='/login'>
              login
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Notification />
      <ErrorBoundary>
        <Routes>
          <Route path='/' element={<BlogList blogs={blogs} />} />
          <Route
            path='/create'
            element={
              user ? (
                <NewBlog onBlogCreated={handleCreate} />
              ) : (
                <Navigate replace to='/login' />
              )
            }
          />
          <Route
            path='/login'
            element={
              <LoginForm
                username={username}
                password={password}
                setUsername={setUsername}
                setPassword={setPassword}
                handleLogin={handleLogin}
              />
            }
          />
          <Route
            path='/blogs/:id'
            element={
              <Blog
                blog={blog}
                user={user}
                handleLike={handleLike}
                handleDelete={handleDelete}
                handleComment={handleComment}
              />
            }
          />
          <Route path='/users' element={<Users />} />
          <Route path='/users/:id' element={<User />} />
          <Route path='*' element={<NotFound />} />
        </Routes>
      </ErrorBoundary>
    </Container>
  )
}

export default App
