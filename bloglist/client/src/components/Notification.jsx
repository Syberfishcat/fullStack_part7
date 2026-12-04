import { Alert } from '@mui/material'
import { useNotification } from '../stores/notificationStore'

const Notification = () => {
  const notification = useNotification()

  if (notification === null) {
    return null
  }

  return (
    <Alert severity={notification.type} sx={{ my: 2 }}>
      {notification.message}
    </Alert>
  )
}
export default Notification
