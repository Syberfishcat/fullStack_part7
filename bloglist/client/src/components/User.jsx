import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Typography } from '@mui/material'
import userService from '../services/users'

const User = () => {
  const { id } = useParams()
  const [user, setUser] = useState(null)

  useEffect(() => {
    userService.getAll().then(users => {
      setUser(users.find(u => u.id === id))
    })
  }, [id])

  if (!user) {
    return null
  }

  return (
    <div>
      <Typography variant='h5' sx={{ my: 2 }}>
        {user.name}
      </Typography>
      <Typography variant='h6'>added blogs</Typography>
      <ul>
        {user.blogs.map(blog => (
          <li key={blog.id}>{blog.title}</li>
        ))}
      </ul>
    </div>
  )
}

export default User
