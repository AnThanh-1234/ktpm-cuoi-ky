/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import Main from './main'

type Props = {
  children: React.ReactNode
}

/**
 * Layout for all standard pages (Header + Footer + global chrome).
 *
 * Every page inside the (main) route group inherits this layout, which
 * wraps content with the Main component (Header, Footer, dialogs, etc.).
 *
 * Pages that need a standalone full-screen layout (e.g. /live-chat) are
 * placed outside this group and only inherit the root [locale]/layout.tsx.
 */
export default function MainLayout({ children }: Props) {
  return <Main>{children}</Main>
}
