import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import {
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText
} from '@mui/material'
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
    <Card sx={{ mt: 2 }}>
      <CardContent>
        <Typography variant='h5' gutterBottom>
          {user.name}
        </Typography>
        <Typography variant='h6'>added blogs</Typography>
        {user.blogs.length === 0 ? (
          <Typography color='text.secondary'>no blogs yet</Typography>
        ) : (
          <List dense>
            {user.blogs.map(blog => (
              <ListItem key={blog.id} divider>
                <ListItemText primary={blog.title} />
              </ListItem>
            ))}
          </List>
        )}
      </CardContent>
    </Card>
  )
}

export default User
