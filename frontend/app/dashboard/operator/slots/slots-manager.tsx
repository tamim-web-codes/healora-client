"use client"

import * as React from "react"
import { motion, type Variants } from "framer-motion"
import {
  CalendarDays,
  CalendarPlus,
  Clock3,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  Pencil,
  Trash2,
  Video,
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
import { apiFetch } from "@/lib/api-fetch"

type SlotMode = "In-Person" | "Online"

type Slot = {
  id: string
  date: string
  startTime: string
  endTime: string
  fee: number
  mode: SlotMode
  status: "available" | "reserved" | "booked"
}

type SlotForm = {
  date: string
  startTime: string
  endTime: string
  fee: string
  mode: "Online"
}

const emptyForm: SlotForm = {
  date: "",
  startTime: "",
  endTime: "",
  fee: "",
  mode: "Online",
}



const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
}

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
}

function SlotFields({
  form,
  onChange,
  t,
  idPrefix,
}: {
  form: SlotForm
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
  t: ReturnType<typeof useLanguage>["t"]
  idPrefix: string
}) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-date`}>{t.slots.date}</Label>
        <Input id={`${idPrefix}-date`} name="date" type="date" value={form.date} onChange={onChange} className="h-11 rounded-xl bg-background/70" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-startTime`}>{t.slots.startTime}</Label>
          <Input id={`${idPrefix}-startTime`} name="startTime" type="time" value={form.startTime} onChange={onChange} className="h-11 rounded-xl bg-background/70" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-endTime`}>{t.slots.endTime}</Label>
          <Input id={`${idPrefix}-endTime`} name="endTime" type="time" value={form.endTime} onChange={onChange} className="h-11 rounded-xl bg-background/70" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-fee`}>{t.slots.fee}</Label>
        <Input id={`${idPrefix}-fee`} name="fee" type="number" min="1" value={form.fee} onChange={onChange} placeholder={t.slots.feePlaceholder} className="h-11 rounded-xl bg-background/70" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-mode`}>{t.slots.mode}</Label>
        <div
          id={`${idPrefix}-mode`}
          role="status"
          className="flex h-11 w-full items-center gap-2 rounded-xl border border-input bg-muted/40 px-3 text-sm font-semibold text-foreground"
        >
          <Video className="size-4 text-emerald-600 dark:text-emerald-400" />
          {t.slots.modeOnline}
        </div>
      </div>
    </>
  )
}

export function SlotsManager() {
  const { t } = useLanguage()
  const { data: session } = authClient.useSession()
  const [slots, setSlots] = React.useState<Slot[]>([])
  const [form, setForm] = React.useState<SlotForm>(emptyForm)
  const [addOpen, setAddOpen] = React.useState(false)
  const [editSlot, setEditSlot] = React.useState<Slot | null>(null)
  const [deleteId, setDeleteId] = React.useState<string | null>(null)
  const [pending, startTransition] = React.useTransition()
  const [page, setPage] = React.useState(1)
  const [pagination, setPagination] = React.useState({
    page: 1,
    limit: 5,
    total: 0,
    totalPages: 1,
  })

  const doctorId = session?.user?.id ?? ""
  const doctorName = session?.user?.name ?? ""
  const isLocked = (slot: Slot) => slot.status === "booked" || slot.status === "reserved"

  const loadSlots = React.useCallback(async () => {
    if (!doctorId) return
    try {
      const params = new URLSearchParams({
        doctorId,
        page: String(page),
        limit: "5",
      })
      const res = await apiFetch(`/api/doctor-slots?${params.toString()}`)
      const json = (await res.json()) as {
        ok: boolean
        data?: Slot[]
        pagination?: typeof pagination
      }
      if (json.ok && Array.isArray(json.data)) setSlots(json.data)
      if (json.pagination) setPagination(json.pagination)
    } catch {
      // keep UI usable if API is not running
    }
  }, [doctorId, page])

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadSlots()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadSlots])

  function onChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  function openAdd() {
    setForm(emptyForm)
    setAddOpen(true)
  }

  function openEdit(slot: Slot) {
    setForm({
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      fee: String(slot.fee),
      mode: "Online",
    })
    setEditSlot(slot)
  }

  function validate() {
    if (!form.date || !form.startTime || !form.endTime || !form.fee || !form.mode) {
      toast.error(t.slots.fillRequired)
      return false
    }
    const fee = Number(form.fee)
    if (!Number.isFinite(fee) || fee <= 0) {
      toast.error(t.slots.invalidFee)
      return false
    }
    return true
  }

  function payload() {
    return {
      // doctorId is derived from the verified JWT on the server
      doctorName,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      fee: Number(form.fee),
      mode: "Online" as const,
    }
  }

  function onAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!validate()) return

    startTransition(async () => {
      try {
        const res = await apiFetch(`/api/doctor-slots`, {
          method: "POST",
          auth: true,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload()),
        })
        const json = (await res.json()) as { ok: boolean; message?: string }
        if (!res.ok || !json.ok) {
          toast.error(json.message || t.slots.saveError)
          return
        }
        setForm(emptyForm)
        setAddOpen(false)
        toast.success(t.slots.success)
        await loadSlots()
      } catch {
        toast.error(t.slots.saveError)
      }
    })
  }

  function onUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!editSlot || !validate()) return

    startTransition(async () => {
      try {
        const res = await apiFetch(`/api/doctor-slots/${editSlot.id}`, {
          method: "PATCH",
          auth: true,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload()),
        })
        const json = (await res.json()) as { ok: boolean; message?: string }
        if (!res.ok || !json.ok) {
          toast.error(json.message || t.slots.updateError)
          return
        }
        setEditSlot(null)
        toast.success(t.slots.updateSuccess)
        await loadSlots()
      } catch {
        toast.error(t.slots.updateError)
      }
    })
  }

  function onDelete() {
    if (!deleteId) return

    startTransition(async () => {
      try {
        const res = await apiFetch(`/api/doctor-slots/${deleteId}`, {
          method: "DELETE",
          auth: true,
        })
        const json = (await res.json()) as { ok: boolean; message?: string }
        if (!res.ok || !json.ok) {
          toast.error(json.message || t.slots.deleteError)
          return
        }
        setDeleteId(null)
        toast.success(t.slots.deleteSuccess)
        await loadSlots()
      } catch {
        toast.error(t.slots.deleteError)
      }
    })
  }

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      <motion.div
        initial="hidden"
        animate="show"
        variants={container}
        className="relative overflow-hidden rounded-3xl border border-border/70 bg-linear-to-br from-teal-50/80 via-background to-sky-50/60 p-5 shadow-sm dark:border-border/60 dark:from-teal-500/[0.07] dark:via-background dark:to-sky-500/[0.05] sm:p-7 lg:p-8"
      >
        <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-teal-400/10 blur-3xl dark:bg-teal-400/5" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 size-72 rounded-full bg-sky-400/10 blur-3xl dark:bg-sky-400/5" />

        <div className="relative">
          <motion.div variants={item} className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-teal-500 to-emerald-500 text-white shadow-lg shadow-teal-500/20">
                <CalendarDays className="size-6" />
              </div>
              <div className="min-w-0">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{t.slots.title}</h1>
                <p className="mt-1 text-sm text-muted-foreground">{t.slots.subtitle}</p>
              </div>
            </div>

            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <Button onClick={openAdd} className="h-11 rounded-xl bg-linear-to-r from-teal-600 to-emerald-600 px-5 font-semibold text-white shadow-md shadow-teal-600/20 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-teal-600/25">
                <CalendarPlus className="size-4" />
                {t.slots.addSlot}
              </Button>
              <DialogContent className="overflow-hidden rounded-2xl border-border/70 bg-popover sm:max-w-lg">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-br from-teal-500/10 to-sky-500/5" />
                <DialogHeader className="relative">
                  <div className="mb-2 grid size-10 place-items-center rounded-xl bg-linear-to-br from-teal-500 to-emerald-500 text-white shadow-md shadow-teal-500/20">
                    <CalendarPlus className="size-5" />
                  </div>
                  <DialogTitle className="text-lg font-semibold">{t.slots.addSlot}</DialogTitle>
                  <DialogDescription>{doctorName ? `${t.slots.doctorPrefix} ${doctorName}` : t.slots.newSlot}</DialogDescription>
                </DialogHeader>
                <form onSubmit={onAdd} className="relative space-y-4">
                  <SlotFields form={form} onChange={onChange} t={t} idPrefix="add" />
                  <DialogFooter className="pt-2">
                    <Button type="button" variant="outline" onClick={() => setAddOpen(false)} className="h-10 rounded-xl">{t.slots.cancel}</Button>
                    <Button type="submit" disabled={pending} className="h-10 rounded-xl bg-linear-to-r from-teal-600 to-emerald-600 font-semibold text-white shadow-md shadow-teal-600/20 disabled:opacity-60">
                      {pending ? <Loader2 className="size-4 animate-spin" /> : <Clock3 className="size-4" />}
                      {pending ? t.slots.saving : t.slots.save}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </motion.div>


          <motion.div variants={item} className="mt-6">
            <Card className="border-border/70 bg-card/80 shadow-sm backdrop-blur-sm dark:border-border/60">
              <CardHeader className="border-b border-border/60">
                <div>
                  <CardTitle className="text-base font-semibold">{t.slots.listTitle}</CardTitle>
                  <CardDescription>{t.slots.listSubtitle}</CardDescription>
                </div>
                <CardAction>
                  <Badge variant="secondary" className="rounded-full px-3">{pagination.total} {t.slots.totalSlots}</Badge>
                </CardAction>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-muted/40">
                    <TableRow className="hover:bg-muted/40">
                      <TableHead className="pl-5">{t.slots.date}</TableHead>
                      <TableHead>{t.slots.time}</TableHead>
                      <TableHead>{t.slots.fee}</TableHead>
                      <TableHead>{t.slots.mode}</TableHead>
                      <TableHead>{t.slots.status}</TableHead>
                      <TableHead className="pr-5 text-right">{t.slots.actions}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {slots.length === 0 ? (
                      <TableRow className="hover:bg-transparent">
                        <TableCell colSpan={6} className="p-0">
                          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="flex flex-col items-center justify-center px-6 py-14 text-center">
                            <div className="grid size-14 place-items-center rounded-2xl border border-dashed border-teal-300 bg-teal-50 text-teal-600 dark:border-teal-800 dark:bg-teal-500/10 dark:text-teal-300">
                              <CalendarDays className="size-6" />
                            </div>
                            <p className="mt-4 text-sm font-semibold text-foreground">{t.slots.noSlotsTitle}</p>
                            <p className="mt-1 max-w-sm text-sm text-muted-foreground">{t.slots.noSlotsDescription}</p>
                          </motion.div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      slots.map((slot) => (
                        <motion.tr key={slot.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="border-b transition-colors last:border-0 hover:bg-muted/40">
                          <TableCell className="pl-5 font-medium text-foreground">{slot.date}</TableCell>
                          <TableCell className="text-muted-foreground">
                            <span className="inline-flex items-center gap-2">
                              <Clock3 className="size-3.5 text-teal-600 dark:text-teal-400" />
                              {slot.startTime} – {slot.endTime}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20">
                              {slot.fee} ৳
                            </span>
                          </TableCell>
                          <TableCell>
                            {slot.mode === "Online" ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20">
                                <Video className="size-3" />
                                {t.slots.modeOnline}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 ring-1 ring-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/20">
                                <MapPin className="size-3" />
                                {t.slots.modeInPerson}
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            {isLocked(slot) ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20">
                                <span className="size-1.5 rounded-full bg-amber-500" />
                                {t.slots.booked}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20">
                                <span className="size-1.5 rounded-full bg-emerald-500" />
                                {t.slots.available}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="pr-5">
                            <div className="flex items-center justify-end gap-2">
                              <Button type="button" variant="outline" size="sm" disabled={isLocked(slot)} onClick={() => openEdit(slot)} className="h-8 rounded-lg border-sky-200 bg-sky-50/50 px-2.5 text-sky-700 hover:bg-sky-100 hover:text-sky-800 disabled:cursor-not-allowed disabled:opacity-40 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/20">
                                <Pencil className="size-3.5" />
                                {t.slots.update}
                              </Button>
                              <Button type="button" variant="outline" size="sm" disabled={isLocked(slot)} onClick={() => setDeleteId(slot.id)} className="h-8 rounded-lg border-rose-200 bg-rose-50/50 px-2.5 text-rose-700 hover:bg-rose-100 hover:text-rose-800 disabled:cursor-not-allowed disabled:opacity-40 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20">
                                <Trash2 className="size-3.5" />
                                {t.slots.delete}
                              </Button>
                            </div>
                          </TableCell>
                        </motion.tr>
                      ))
                    )}
                  </TableBody>
                </Table>
                {pagination.total > 0 && (
                  <div className="flex flex-col gap-3 border-t border-border/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>{t.slots.show}</span>
                      <span className="h-8 rounded-lg border border-border bg-background px-2 text-xs font-bold leading-8">
                        5
                      </span>
                      <span>
                        {t.slots.of}{" "}
                        <strong className="text-foreground">{pagination.total}</strong>{" "}
                        {t.slots.records}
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
                        {t.slots.previous}
                      </button>
                      <span className="grid size-9 place-items-center rounded-lg bg-teal-700 text-xs font-black text-white">
                        {pagination.page}
                      </span>
                      <span className="text-xs text-muted-foreground">/ {pagination.totalPages}</span>
                      <button
                        type="button"
                        disabled={pagination.page >= pagination.totalPages}
                        onClick={() => setPage((value) => Math.min(pagination.totalPages, value + 1))}
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-bold transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {t.slots.next}
                        <ChevronRight className="size-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>

      <Dialog open={!!editSlot} onOpenChange={(open) => !open && setEditSlot(null)}>
        <DialogContent className="overflow-hidden rounded-2xl border-border/70 bg-popover sm:max-w-lg">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-br from-sky-500/10 to-teal-500/5" />
          <DialogHeader className="relative">
            <div className="mb-2 grid size-10 place-items-center rounded-xl bg-linear-to-br from-sky-500 to-teal-500 text-white shadow-md shadow-sky-500/20">
              <Pencil className="size-5" />
            </div>
            <DialogTitle className="text-lg font-semibold">{t.slots.editSlot}</DialogTitle>
            <DialogDescription>{t.slots.editSlotSubtitle}</DialogDescription>
          </DialogHeader>
          <form onSubmit={onUpdate} className="relative space-y-4">
            <SlotFields form={form} onChange={onChange} t={t} idPrefix="edit" />
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setEditSlot(null)} className="h-10 rounded-xl">{t.slots.cancel}</Button>
              <Button type="submit" disabled={pending} className="h-10 rounded-xl bg-linear-to-r from-sky-600 to-teal-600 font-semibold text-white shadow-md shadow-sky-600/20 disabled:opacity-60">
                {pending ? <Loader2 className="size-4 animate-spin" /> : <Pencil className="size-4" />}
                {pending ? t.slots.updating : t.slots.update}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <DialogContent className="overflow-hidden rounded-2xl border-border/70 bg-popover sm:max-w-md">
          <DialogHeader>
            <div className="mb-2 grid size-10 place-items-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/70 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/20">
              <Trash2 className="size-5" />
            </div>
            <DialogTitle className="text-lg font-semibold">{t.slots.deleteTitle}</DialogTitle>
            <DialogDescription>{t.slots.deleteDescription}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => setDeleteId(null)} className="h-10 rounded-xl">{t.slots.cancel}</Button>
            <Button type="button" disabled={pending} onClick={onDelete} className="h-10 rounded-xl bg-rose-600 font-semibold text-white hover:bg-rose-700 disabled:opacity-60">
              {pending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              {pending ? t.slots.deleting : t.slots.delete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

