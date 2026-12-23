"use client"

import * as React from "react"
import Image from "next/image"
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react"
import { toast } from "sonner"

import { useLanguage } from "@/components/language-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { authClient } from "@/lib/auth-client"
import { apiFetch, API_URL } from "@/lib/api-fetch";
import { ROLES, type Role } from "@/lib/roles"
import { cn } from "@/lib/utils"

type RoleFilter = "all" | Role

type AdminUser = {
  id: string
  name: string
  email: string
  phone: string
  emailVerified: boolean
  image: string | null
  role: Role
  createdAt: string | null
  updatedAt: string | null
}

type AdminUserSummary = {
  total: number
  admin: number
  operator: number
  patient: number
}

type AdminUsersResponse = {
  ok?: boolean
  data?: AdminUser[]
  summary?: AdminUserSummary
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  message?: string
}

const EMPTY_SUMMARY: AdminUserSummary = {
  total: 0,
  admin: 0,
  operator: 0,
  patient: 0,
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
}

export default function AdminUsersPage() {
  const { lang, t } = useLanguage()
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const [users, setUsers] = React.useState<AdminUser[]>([])
  const [summary, setSummary] = React.useState<AdminUserSummary>(EMPTY_SUMMARY)
  const [page, setPage] = React.useState(1)
  const [pagination, setPagination] = React.useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  })
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [roleFilter, setRoleFilter] = React.useState<RoleFilter>("all")
  const [search, setSearch] = React.useState("")
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [inspectUser, setInspectUser] = React.useState<AdminUser | null>(null)

  const isAdmin = session?.user?.role === ROLES.ADMIN

  const formatNumber = React.useCallback(
    (value: number) =>
      lang === "bn"
        ? value.toLocaleString("bn-BD")
        : value.toLocaleString("en-IN"),
    [lang]
  )

  const formatDate = React.useCallback(
    (value: string | null) => {
      if (!value) return t.adminUsers.dialog.notProvided
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return t.adminUsers.dialog.notProvided
      return date.toLocaleString(lang === "bn" ? "bn-BD" : "en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    },
    [lang, t.adminUsers.dialog.notProvided]
  )

  const loadUsers = React.useCallback(
    async (opts?: { signal?: AbortSignal }) => {
      if (!isAdmin) return
      setLoading(true)
      setError(null)

      try {
        const params = new URLSearchParams()
        if (roleFilter !== "all") params.set("role", roleFilter)
        if (search.trim()) params.set("search", search.trim())
        params.set("page", String(page))
        params.set("limit", "10")

        const response = await apiFetch(`/api/admin/users?${params.toString()}`, { auth: true,
            signal: opts?.signal,
            cache: "no-store",
            credentials: "include",
          }
        )
        const json = (await response.json()) as AdminUsersResponse
        if (!response.ok || !json.ok) {
          setError(json.message || t.adminUsers.loadError)
          return
        }
        setUsers(json.data ?? [])
        setSummary(json.summary ?? EMPTY_SUMMARY)
        if (json.pagination) setPagination(json.pagination)
        setInspectUser((prev) =>
          prev ? (json.data ?? []).find((user) => user.id === prev.id) ?? prev : null
        )
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return
        setError(
          err instanceof Error && err.message
            ? err.message
            : t.adminUsers.loadError
        )
      } finally {
        if (!opts?.signal?.aborted) setLoading(false)
      }
    },
    [isAdmin, roleFilter, search, page, t.adminUsers.loadError]
  )

  React.useEffect(() => {
    if (sessionPending || !isAdmin) return
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      void loadUsers({ signal: controller.signal })
    }, 250)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [sessionPending, isAdmin, roleFilter, search, page, loadUsers])

  async function updateRole(user: AdminUser, role: Role) {
    setBusyId(user.id)
    try {
      const response = await apiFetch(`/api/admin/users/${encodeURIComponent(user.id)}`, { auth: true,
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ role }),
        }
      )
      const json = (await response.json()) as {
        ok?: boolean
        data?: AdminUser
        message?: string
      }
      if (!response.ok || !json.ok) {
        toast.error(json.message || t.adminUsers.messages.updateError)
        return
      }
      toast.success(t.adminUsers.messages.updated)
      if (json.data) {
        setInspectUser((prev) =>
          prev?.id === user.id ? json.data ?? prev : prev
        )
      }
      await loadUsers()
    } catch {
      toast.error(t.adminUsers.messages.updateError)
    } finally {
      setBusyId(null)
    }
  }

  const roleLabel = React.useCallback(
    (role: Role) => t.adminUsers.filters[role],
    [t.adminUsers.filters]
  )

  if (sessionPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <span className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Loader2 className="size-5 animate-spin text-teal-600" />
          {t.adminUsers.loading}
        </span>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Card className="border-rose-200 dark:border-rose-900">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
              <ShieldAlert className="size-6" />
            </div>
            <CardTitle>{t.adminUsers.accessDeniedTitle}</CardTitle>
            <CardDescription>{t.adminUsers.accessDeniedDescription}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }



  const filterTabs: { id: RoleFilter; label: string }[] = [
    { id: "all", label: t.adminUsers.filters.all },
    { id: ROLES.ADMIN, label: t.adminUsers.filters.admin },
    { id: ROLES.OPERATOR, label: t.adminUsers.filters.operator },
    { id: ROLES.PATIENT, label: t.adminUsers.filters.patient },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t.adminUsers.title}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            {t.adminUsers.subtitle}
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => void loadUsers()} disabled={loading} className="shrink-0 cursor-pointer gap-2 self-start rounded-xl">
          <RefreshCw className={cn("size-4", loading && "animate-spin")} />
          {t.adminUsers.refresh}
        </Button>
      </div>
      <Card className="mb-6 rounded-2xl">
        <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setPage(1)
                  setRoleFilter(tab.id)
                }}
                className={cn(
                  "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  roleFilter === tab.id
                    ? "border-teal-600 bg-teal-600 text-white shadow-sm"
                    : "border-border bg-background text-muted-foreground hover:border-teal-500/40 hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(e) => {
                setPage(1)
                setSearch(e.target.value)
              }}
              placeholder={t.adminUsers.searchPlaceholder}
              className="h-10 rounded-xl pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {loading && (
        <Card className="rounded-2xl">
          <CardContent className="flex min-h-56 items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-teal-600" />
            {t.adminUsers.loading}
          </CardContent>
        </Card>
      )}

      {!loading && error && (
        <Card className="rounded-2xl border-rose-200 bg-rose-50/70 dark:border-rose-900 dark:bg-rose-950/30">
          <CardContent className="p-8 text-center text-sm text-rose-700 dark:text-rose-300">{error}</CardContent>
        </Card>
      )}

      {!loading && !error && users.length === 0 && (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="flex flex-col items-center justify-center px-4 py-14 text-center">
            <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <Search className="size-6" />
            </div>
            <h2 className="text-base font-semibold text-foreground">{t.adminUsers.empty.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t.adminUsers.empty.description}</p>
            <Button type="button" variant="outline" onClick={() => { setPage(1); setRoleFilter("all"); setSearch("") }} className="mt-4 cursor-pointer rounded-xl">
              {t.adminUsers.empty.clearFilters}
            </Button>
          </CardContent>
        </Card>
      )}

      {!loading && !error && users.length > 0 && (
        <>
          <Card className="hidden overflow-hidden rounded-2xl md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.adminUsers.table.user}</TableHead>
                  <TableHead>{t.adminUsers.table.role}</TableHead>
                  <TableHead>{t.adminUsers.table.status}</TableHead>
                  <TableHead>{t.adminUsers.table.contact}</TableHead>
                  <TableHead>{t.adminUsers.table.joined}</TableHead>
                  <TableHead className="text-right">{t.adminUsers.table.actions}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-teal-100 text-xs font-bold text-teal-700 dark:bg-teal-900/50 dark:text-teal-300">
                          {user.image ? (
                            <Image
                              src={user.image}
                              alt={user.name || "User"}
                              fill
                              unoptimized
                              sizes="40px"
                              className="object-cover"
                            />
                          ) : (
                            getInitials(user.name) || "U"
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">{user.name || t.adminUsers.dialog.notProvided}</p>
                          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-300">
                        {roleLabel(user.role)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn(user.emailVerified ? "border-teal-200 text-teal-700" : "border-slate-200 text-muted-foreground")}>
                        {user.emailVerified ? t.adminUsers.status.verified : t.adminUsers.status.unverified}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-xs font-medium text-foreground">{user.email || t.adminUsers.dialog.notProvided}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{user.phone || t.adminUsers.dialog.notProvided}</p>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{formatDate(user.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => setInspectUser(user)} className="cursor-pointer gap-1 rounded-lg">
                          <Eye className="size-3.5" />
                          {t.adminUsers.actions.inspect}
                        </Button>
                        <select
                          value={user.role}
                          disabled={busyId === user.id}
                          aria-label={`${t.adminUsers.actions.role}: ${user.name}`}
                          onChange={(event) => void updateRole(user, event.target.value as Role)}
                          className="h-8 cursor-pointer rounded-lg border border-border bg-background px-2 text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-teal-500/30"
                        >
                          <option value={ROLES.ADMIN}>{t.adminUsers.filters.admin}</option>
                          <option value={ROLES.OPERATOR}>{t.adminUsers.filters.operator}</option>
                          <option value={ROLES.PATIENT}>{t.adminUsers.filters.patient}</option>
                        </select>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <div className="grid gap-3 md:hidden">
            {users.map((user) => (
              <Card key={user.id} className="rounded-2xl">
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start gap-3">
                    <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-teal-100 text-xs font-bold text-teal-700 dark:bg-teal-900/50 dark:text-teal-300">
                      {user.image ? (
                        <Image
                          src={user.image}
                          alt={user.name || "User"}
                          fill
                          unoptimized
                          sizes="44px"
                          className="object-cover"
                        />
                      ) : (
                        getInitials(user.name) || "U"
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{user.name || t.adminUsers.dialog.notProvided}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-300">
                      {roleLabel(user.role)}
                    </Badge>
                    <Badge variant="outline" className="text-muted-foreground">
                      {user.emailVerified ? t.adminUsers.status.verified : t.adminUsers.status.unverified}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg border border-border bg-muted/30 p-2">
                      <p className="text-muted-foreground">{t.adminUsers.table.contact}</p>
                      <p className="mt-1 truncate font-medium text-foreground">{user.phone || user.email || t.adminUsers.dialog.notProvided}</p>
                    </div>
                    <div className="rounded-lg border border-border bg-muted/30 p-2">
                      <p className="text-muted-foreground">{t.adminUsers.table.joined}</p>
                      <p className="mt-1 font-medium text-foreground">{formatDate(user.createdAt)}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => setInspectUser(user)} className="cursor-pointer gap-1 rounded-lg">
                      <Eye className="size-3.5" />
                      {t.adminUsers.actions.inspect}
                    </Button>
                    <select
                      value={user.role}
                      disabled={busyId === user.id}
                      aria-label={`${t.adminUsers.actions.role}: ${user.name}`}
                      onChange={(event) => void updateRole(user, event.target.value as Role)}
                      className="h-8 cursor-pointer rounded-lg border border-border bg-background px-2 text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-teal-500/30"
                    >
                      <option value={ROLES.ADMIN}>{t.adminUsers.filters.admin}</option>
                      <option value={ROLES.OPERATOR}>{t.adminUsers.filters.operator}</option>
                      <option value={ROLES.PATIENT}>{t.adminUsers.filters.patient}</option>
                    </select>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {pagination.total > 0 && (
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{t.adminUsers.pagination.show}</span>
                <span className="h-8 rounded-lg border border-border bg-background px-2 text-xs font-bold leading-8">
                  {pagination.limit}
                </span>
                <span>
                  {t.adminUsers.pagination.of}{" "}
                  <strong className="text-foreground">
                    {formatNumber(pagination.total)}
                  </strong>{" "}
                  {t.adminUsers.pagination.records}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-bold transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="size-3.5" />
                  {t.adminUsers.pagination.previous}
                </button>
                <span className="grid size-9 place-items-center rounded-lg bg-teal-700 text-xs font-black text-white">
                  {pagination.page}
                </span>
                <span className="text-xs text-muted-foreground">
                  / {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    setPage((value) =>
                      Math.min(pagination.totalPages, value + 1)
                    )
                  }
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-bold transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {t.adminUsers.pagination.next}
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <Dialog open={Boolean(inspectUser)} onOpenChange={(open) => { if (!open) setInspectUser(null) }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          {inspectUser && (
            <>
              <DialogHeader>
                <DialogTitle>{t.adminUsers.dialog.title}</DialogTitle>
                <DialogDescription>{t.adminUsers.dialog.subtitle}</DialogDescription>
              </DialogHeader>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  [t.adminUsers.dialog.userId, inspectUser.id],
                  [t.adminUsers.dialog.name, inspectUser.name || t.adminUsers.dialog.notProvided],
                  [t.adminUsers.dialog.email, inspectUser.email || t.adminUsers.dialog.notProvided],
                  [t.adminUsers.dialog.phone, inspectUser.phone || t.adminUsers.dialog.notProvided],
                  [t.adminUsers.dialog.role, roleLabel(inspectUser.role)],
                  [t.adminUsers.dialog.emailStatus, inspectUser.emailVerified ? t.adminUsers.status.verified : t.adminUsers.status.unverified],
                  [t.adminUsers.dialog.joined, formatDate(inspectUser.createdAt)],
                  [t.adminUsers.dialog.updated, formatDate(inspectUser.updatedAt)],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-border bg-muted/30 p-3">
                    <p className="text-xs font-medium text-muted-foreground">{label}</p>
                    <p className="mt-1 break-all text-sm font-semibold text-foreground">{value}</p>
                  </div>
                ))}
              </div>
              <DialogFooter>
                <select
                  value={inspectUser.role}
                  disabled={busyId === inspectUser.id}
                  onChange={(event) => void updateRole(inspectUser, event.target.value as Role)}
                  className="h-9 cursor-pointer rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground"
                >
                  <option value={ROLES.ADMIN}>{t.adminUsers.filters.admin}</option>
                  <option value={ROLES.OPERATOR}>{t.adminUsers.filters.operator}</option>
                  <option value={ROLES.PATIENT}>{t.adminUsers.filters.patient}</option>
                </select>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
