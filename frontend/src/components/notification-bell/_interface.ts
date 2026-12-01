export interface INotification {
  id: string
  type: string
  payload: Record<string, unknown>
  createdAt: string
  isRead: boolean
}

export interface INotificationFeed {
  items: {
    data: INotification[]
  }
  unreadCount: number
}
