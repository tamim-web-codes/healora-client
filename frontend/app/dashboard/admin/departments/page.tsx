"use client"
import { apiFetch, API_URL } from "@/lib/api-fetch";

import * as React from "react"
import { motion, type Variants } from "framer-motion"
import {
  Activity,
  Baby,
  Bone,
  Brain,
  Building2,
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Stethoscope,
  Trash2,
  } from "lucide-react"
import { toast } from "sonner"

import { useLanguage } from "@/components/language-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { authClient } from "@/lib/auth-client"
import { ROLES } from "@/lib/roles"
import { cn } from "@/lib/utils"


type Department = {
  id: string
  name: string
  slug: string
  description: string
  icon: string
  doctorCount: number
  createdAt: string | null
  updatedAt: string | null
}

type DepartmentResponse = {
  ok?: boolean
  data?: Department[] | Department
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  message?: string
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}
const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
}

const DEPARTMENT_ICONS = [
  { key: "stethoscope", label: "Stethoscope", icon: Stethoscope },
  { key: "sparkles", label: "Sparkles", icon: Sparkles },
  { key: "building", label: "Building", icon: Building2 },
  { key: "building2", label: "Building2", icon: Building2 },
  { key: "heartpulse", label: "HeartPulse", icon: HeartPulse },
  { key: "heart-pulse", label: "Heart / Cardiology", icon: HeartPulse },
  { key: "brain", label: "Brain", icon: Brain },
  { key: "brain", label: "Brain / Neurology", icon: Brain },
  { key: "baby", label: "Baby", icon: Baby },
  { key: "baby", label: "Baby / Pediatrics", icon: Baby },
  { key: "bone", label: "Bone", icon: Bone },
  { key: "bone", label: "Bone / Orthopedics", icon: Bone },
  { key: "activity", label: "Activity", icon: Activity },
  { key: "general-medicine", label: "General Medicine", icon: Stethoscope },
  { key: "gynecology", label: "Gynecology", icon: Activity },
] as const

function DepartmentIcon({ icon, className }: { icon?: string; className?: string }) {
  const normalized = String(icon ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
  const option = DEPARTMENT_ICONS.find(
    (item) =>
      item.key === normalized ||
      item.key.toLowerCase() === normalized.replace(/-/g, "")
  )
  const Icon = option?.icon ?? Building2
  return <Icon className={className} />
}

function Stat({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ElementType
  label: string
  value: number
  accent: string
}) {
  return (
    <motion.div variants={item}>
      <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-card/80 p-5 shadow-sm dark:border-border/60">
        <div className={cn("pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-linear-to-br opacity-40 blur-2xl", accent)} />
        <div className="relative flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">{value}</p>
          </div>
          <div className={cn("grid size-11 place-items-center rounded-xl bg-linear-to-br text-white shadow-sm", accent)}>
            <Icon className="size-5" />
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default function AdminDepartmentsPage() {
  const { t } = useLanguage()
  const { data: session, isPending } = authClient.useSession()
  const [departments, setDepartments] = React.useState<Department[]>([])
  const [page, setPage] = React.useState(1)
  const [pagination, setPagination] = React.useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  })
  const [loading, setLoading] = React.useState(true)
  const [refreshing, setRefreshing] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const [addOpen, setAddOpen] = React.useState(false)
  const [editTarget, setEditTarget] = React.useState<Department | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<Department | null>(null)
  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [icon, setIcon] = React.useState("")
  const [saving, setSaving] = React.useState(false)

  const isAdmin = session?.user?.role === ROLES.ADMIN

  const loadDepartments = React.useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true)
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      })
      if (search.trim()) params.set("search", search.trim())
      const res = await apiFetch(`/api/departments?${params.toString()}`, { auth: true,
        cache: "no-store",
      })
      const json = (await res.json()) as DepartmentResponse
      if (!res.ok || !json.ok) {
        throw new Error((json.message as string) ?? t.adminDepartments.loadError)
      }
      setDepartments(Array.isArray(json.data) ? json.data : [])
      if (json.pagination) setPagination(json.pagination)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t.adminDepartments.loadError)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [page, search, t.adminDepartments.loadError])

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDepartments()
    }, search ? 250 : 0)
    return () => window.clearTimeout(timer)
  }, [loadDepartments, search])


  function openAdd() {
    setName("")
    setDescription("")
    setIcon("")
    setAddOpen(true)
  }

  function openEdit(dep: Department) {
    setEditTarget(dep)
    setName(dep.name)
    setDescription(dep.description ?? "")
    setIcon(dep.icon || "")
  }

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      toast.error(t.adminDepartments.nameRequired)
      return
    }
    setSaving(true)
    try {
      const res = await apiFetch(`/api/departments`, { auth: true,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: name.trim(), description: description.trim(), icon }),
      })
      const json = (await res.json()) as DepartmentResponse
      if (!res.ok || !json.ok) throw new Error((json.message as string) ?? t.adminDepartments.createError)
      toast.success(t.adminDepartments.createSuccess)
      setAddOpen(false)
      await loadDepartments()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t.adminDepartments.createError)
    } finally {
      setSaving(false)
    }
  }

  async function onUpdate(e: React.FormEvent) {
    e.preventDefault()
    if (!editTarget) return
    if (!name.trim()) {
      toast.error(t.adminDepartments.nameRequired)
      return
    }
    setSaving(true)
    try {
      const res = await apiFetch(`/api/departments/${encodeURIComponent(editTarget.id)}`, { auth: true,
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: name.trim(), description: description.trim(), icon }),
      })
      const json = (await res.json()) as DepartmentResponse
      if (!res.ok || !json.ok) throw new Error((json.message as string) ?? t.adminDepartments.updateError)
      toast.success(t.adminDepartments.updateSuccess)
      setEditTarget(null)
      await loadDepartments()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t.adminDepartments.updateError)
    } finally {
      setSaving(false)
    }
  }

  async function onDelete() {
    if (!deleteTarget) return
    setSaving(true)
    try {
      const res = await apiFetch(`/api/departments/${encodeURIComponent(deleteTarget.id)}`, { auth: true,
        method: "DELETE",
        credentials: "include",
      })
      const json = (await res.json()) as DepartmentResponse
      if (!res.ok || !json.ok) throw new Error((json.message as string) ?? t.adminDepartments.deleteError)
      toast.success(t.adminDepartments.deleteSuccess)
      setDeleteTarget(null)
      await loadDepartments()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t.adminDepartments.deleteError)
    } finally {
      setSaving(false)
    }
  }

  if (!isPending && !isAdmin) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-6 dark:bg-[#080f1e] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-2xl border border-rose-200 bg-white p-8 text-center dark:border-rose-500/20 dark:bg-slate-900">
          <h1 className="text-xl font-black text-slate-900 dark:text-white">{t.adminDepartments.accessDeniedTitle}</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t.adminDepartments.accessDeniedDescription}</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 dark:bg-[#080f1e] dark:text-white sm:px-6 lg:px-8">
      <motion.div initial="hidden" animate="show" variants={container} className="mx-auto w-full max-w-6xl">
        <motion.div variants={item} className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-teal-600 dark:text-teal-400">
              <Building2 className="size-4" />
              {t.adminDepartments.badge}
            </div>
            <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{t.adminDepartments.title}</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t.adminDepartments.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => void loadDepartments(true)} disabled={refreshing} className="h-10 rounded-xl">
              {refreshing ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
              {refreshing ? t.adminDepartments.refreshing : t.adminDepartments.refresh}
            </Button>
            <Button onClick={openAdd} className="h-10 rounded-xl bg-linear-to-r from-teal-600 to-emerald-600 font-semibold text-white shadow-md shadow-teal-600/20">
              <Plus className="size-4" />
              {t.adminDepartments.add}
            </Button>
          </div>
        </motion.div>
  
        <motion.div variants={item} className="mt-6">
          <Card className="border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800">
              <div>
                <CardTitle className="text-base font-semibold">{t.adminDepartments.listTitle}</CardTitle>
                <CardDescription>{t.adminDepartments.listSubtitle}</CardDescription>
              </div>
              <CardAction>
                <Badge variant="secondary" className="rounded-full px-3">{pagination.total} {t.adminDepartments.records}</Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="p-0">
              <div className="border-b border-slate-100 p-4 dark:border-slate-800">
                <div className="relative max-w-sm">
                  <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={search}
                    onChange={(e) => {
                      setPage(1)
                      setSearch(e.target.value)
                    }}
                    placeholder={t.adminDepartments.search}
                    className="h-10 rounded-xl pl-9"
                  />
                </div>
              </div>
              <Table>
                <TableHeader className="bg-slate-50/80 dark:bg-slate-800/40">
                  <TableRow>
                    <TableHead className="pl-5">{t.adminDepartments.name}</TableHead>
                    <TableHead>{t.adminDepartments.description}</TableHead>
                    <TableHead>{t.adminDepartments.doctors}</TableHead>
                    <TableHead className="pr-5 text-right">{t.adminDepartments.actions}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={4} className="h-40 text-center"><Loader2 className="mx-auto size-6 animate-spin text-teal-600" /></TableCell>
                    </TableRow>
                  ) : departments.length === 0 ? (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={4} className="py-14 text-center text-sm text-slate-500 dark:text-slate-400">{t.adminDepartments.empty}</TableCell>
                    </TableRow>
                  ) : (
                    departments.map((dep) => (
                      <TableRow key={dep.id} className="border-b last:border-0 hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                        <TableCell className="pl-5">
                          <div className="flex items-center gap-3">
                            <span className="grid size-9 place-items-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
                              <DepartmentIcon icon={dep.icon} className="size-4" />
                            </span>
                            <span className="font-semibold text-slate-800 dark:text-slate-100">{dep.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-sm truncate text-slate-500 dark:text-slate-400">{dep.description || "—"}</TableCell>
                        <TableCell>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 ring-1 ring-teal-200/80 dark:bg-teal-500/10 dark:text-teal-300 dark:ring-teal-500/20">
                            <Stethoscope className="size-3" /> {dep.doctorCount}
                          </span>
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button type="button" variant="outline" size="sm" onClick={() => openEdit(dep)} className="h-8 rounded-lg">
                              <Pencil className="size-3.5" /> {t.adminDepartments.edit}
                            </Button>
                            <Button type="button" variant="outline" size="sm" onClick={() => setDeleteTarget(dep)} className="h-8 rounded-lg border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-500/20 dark:text-rose-300 dark:hover:bg-rose-500/10">
                              <Trash2 className="size-3.5" /> {t.adminDepartments.delete}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              {pagination.total > 0 && (
                <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{t.adminDepartments.pagination.show}</span>
                    <span className="h-8 rounded-lg border border-border bg-background px-2 text-xs font-bold leading-8">
                      {pagination.limit}
                    </span>
                    <span>
                      {t.adminDepartments.pagination.of}{" "}
                      <strong className="text-foreground">{pagination.total}</strong>{" "}
                      {t.adminDepartments.pagination.records}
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
                      {t.adminDepartments.pagination.previous}
                    </button>
                    <span className="grid size-9 place-items-center rounded-lg bg-teal-700 text-xs font-black text-white">
                      {pagination.page}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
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
                      {t.adminDepartments.pagination.next}
                      <ChevronRight className="size-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t.adminDepartments.addTitle}</DialogTitle>
            <DialogDescription>{t.adminDepartments.addSubtitle}</DialogDescription>
          </DialogHeader>
          <form onSubmit={onCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="dep-name">{t.adminDepartments.name}</Label>
              <Input id="dep-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder={t.adminDepartments.namePlaceholder} className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dep-icon">{t.adminDepartments.icon}</Label>
              <Input
                id="dep-icon"
                value={icon}
                onChange={(event) => setIcon(event.target.value)}
                maxLength={40}
                placeholder="Stethoscope"
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dep-desc">{t.adminDepartments.description}</Label>
              <textarea id="dep-desc" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} rows={3} placeholder={t.adminDepartments.descriptionPlaceholder} className="w-full rounded-xl border border-input bg-transparent p-3 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>{t.adminDepartments.cancel}</Button>
              <Button type="submit" disabled={saving} className="bg-teal-700 text-white hover:bg-teal-800">
                {saving ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
                {saving ? t.adminDepartments.saving : t.adminDepartments.save}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editTarget} onOpenChange={(open) => !open && setEditTarget(null)}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t.adminDepartments.editTitle}</DialogTitle>
            <DialogDescription>{t.adminDepartments.editSubtitle}</DialogDescription>
          </DialogHeader>
          <form onSubmit={onUpdate} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-dep-name">{t.adminDepartments.name}</Label>
              <Input id="edit-dep-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-dep-icon">{t.adminDepartments.icon}</Label>
              <Input
                id="edit-dep-icon"
                value={icon}
                onChange={(event) => setIcon(event.target.value)}
                maxLength={40}
                placeholder="Stethoscope"
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-dep-desc">{t.adminDepartments.description}</Label>
              <textarea id="edit-dep-desc" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} rows={3} className="w-full rounded-xl border border-input bg-transparent p-3 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditTarget(null)}>{t.adminDepartments.cancel}</Button>
              <Button type="submit" disabled={saving} className="bg-sky-600 text-white hover:bg-sky-700">
                {saving ? <Loader2 className="size-4 animate-spin" /> : <Pencil className="size-4" />}
                {saving ? t.adminDepartments.saving : t.adminDepartments.update}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t.adminDepartments.deleteTitle}</DialogTitle>
            <DialogDescription>
              {t.adminDepartments.deleteDescription}
              {deleteTarget && deleteTarget.doctorCount > 0
                ? ` (${deleteTarget.doctorCount} ${t.adminDepartments.doctors})`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>{t.adminDepartments.cancel}</Button>
            <Button type="button" disabled={saving} onClick={() => void onDelete()} className="bg-rose-600 text-white hover:bg-rose-700">
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              {saving ? t.adminDepartments.deleting : t.adminDepartments.delete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}



