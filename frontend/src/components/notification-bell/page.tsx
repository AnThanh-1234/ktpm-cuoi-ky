'use client'

import {
  Box,
  CircularProgress,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Popover,
  Typography,
} from '@mui/material'
import BellIcon from '@/components/icons/notification-bell'
import { Lang } from '@/i18n/lang'
import { formatDateTime, trans } from '@/shared/utils'
import { styles, useNotificationBell } from '.'

export default function NotificationBell() {
  const bell = useNotificationBell()

  return (
    <>
      <IconButton
        aria-label={trans(Lang.notifications.label)}
        onClick={bell.toggle}
        size="small"
      >
        <BellIcon count={bell.feed?.unreadCount ?? 0} />
      </IconButton>
      <Popover
        open={bell.open}
        anchorEl={bell.anchor}
        onClose={bell.close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: styles.popoverPaper } }}
      >
        <Box sx={styles.popover}>
          <Typography variant="t2" sx={styles.title}>
            {trans(Lang.notifications.title)}
          </Typography>
          {bell.loading && !bell.feed ? (
            <Box sx={styles.loading}>
              <CircularProgress
                size={24}
                aria-label={trans(Lang.notifications.loading)}
              />
            </Box>
          ) : bell.feed?.items.data.length ? (
            <List disablePadding>
              {bell.feed.items.data.map((notification) => (
                <ListItemButton
                  key={notification.id}
                  sx={[
                    styles.notification,
                    !notification.isRead && styles.unread,
                  ]}
                  onClick={() => bell.markRead(notification)}
                >
                  <ListItemText
                    primary={
                      <Typography variant="c2" sx={styles.message}>
                        {bell.renderMessage(notification)}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="c4" sx={styles.date}>
                        {formatDateTime(notification.createdAt, bell.locale)}
                      </Typography>
                    }
                  />
                </ListItemButton>
              ))}
            </List>
          ) : (
            <Typography variant="c2" sx={styles.empty}>
              {trans(Lang.notifications.empty)}
            </Typography>
          )}
        </Box>
      </Popover>
    </>
  )
}
