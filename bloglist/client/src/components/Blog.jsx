import { useState } from 'react'
import NotFound from './NotFound'
import {
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  TextField,
  List,
  ListItem,
  ListItemText
} from '@mui/material'

const Blog = ({ blog, user, handleLike, handleDelete, handleComment }) => {
  const [comment, setComment] = useState('')

  if (!blog) {
    return <NotFound />
  }

  const addComment = event => {
    event.preventDefault()
    handleComment(blog, comment)
    setComment('')
  }

  const canDelete = user?.username === blog.user.username

  return (
    <Card sx={{ mt: 2 }}>
      <CardContent>
        <Typography variant='h5' gutterBottom>
          {blog.title}
        </Typography>
        <Typography color='text.secondary' gutterBottom>
          by {blog.author}
        </Typography>
        <Typography gutterBottom>
          <a href={blog.url} target='_blank' rel='noreferrer'>
            {blog.url}
          </a>
        </Typography>
        <Typography variant='body2' color='text.secondary' gutterBottom>
          Added by {blog.user.name}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography>{blog.likes} likes</Typography>
          {user && (
            <Button
              variant='outlined'
              size='small'
              onClick={() => handleLike(blog)}
            >
              like
            </Button>
          )}
          {canDelete && (
            <Button
              variant='outlined'
              size='small'
              color='error'
              onClick={() => handleDelete(blog)}
            >
              remove
            </Button>
          )}
        </Box>
        <Typography variant='h6' sx={{ mt: 3 }}>
          comments
        </Typography>
        <Box
          component='form'
          onSubmit={addComment}
          sx={{ display: 'flex', gap: 1, my: 1 }}
        >
          <TextField
            size='small'
            label='add a comment'
            value={comment}
            onChange={({ target }) => setComment(target.value)}
          />
          <Button type='submit' variant='contained'>
            add comment
          </Button>
        </Box>
        <List dense>
          {blog.comments.map((comment, index) => (
            <ListItem key={index} divider>
              <ListItemText primary={comment} />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  )
}

export default Blog
