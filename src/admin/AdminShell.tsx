import { lazy, Suspense } from 'react'
import { AdminPanelSkeleton } from '../components/Skeleton'
import { useContent } from '../content/ContentContext'
import { AdminToolbar } from './AdminToolbar'

const AdminEditor = lazy(() => import('./AdminEditor').then((module) => ({ default: module.AdminEditor })))

export function AdminShell() {
  const { drawerOpen } = useContent()

  return (
    <>
      <AdminToolbar />
      {drawerOpen && (
        <Suspense fallback={<AdminPanelSkeleton />}>
          <AdminEditor />
        </Suspense>
      )}
    </>
  )
}
