"use client"

import * as React from "react"
import { motion, type Variants } from "framer-motion"
import {
  CalendarCheck2,
  CalendarDays,
  CalendarPlus,
  Clock3,
  Loader2,
  MapPin,
  Video,
  type LucideIcon,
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
  DialogTrigger,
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
import { cn } from "@/lib/utils"

type SlotMode = "In-Person" | "Online"

type Slot = {
  id: string
  date: string
  startTime: string
  endTime: string
  fee: number
  mode: SlotMode
}

const emptyForm = {
  date: "",
  startTime: "",
  endTime: "",
  fee: "",
  mode: "In-Person" as SlotMode,
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
}

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: "easeOut" },
  },
}



export function SlotsManager() {
  const { t } = useLanguage()
  const { data: session } = authClient.useSession()
  const [open, setOpen] = React.useState(false)
  const [slots, setSlots] = React.useState<Slot[]>([])
  const [form, setForm] = React.useState(emptyForm)
  const [pending, startTransition] = React.useTransition()

  const doctorName = session?.user?.name ?? ""
  const inPersonCount = slots.filter((slot) => slot.mode === "In-Person").length
  const onlineCount = slots.filter((slot) => slot.mode === "Online").length

  function onChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (
      !form.date ||
      !form.startTime ||
      !form.endTime ||
      !form.fee ||
      !form.mode
    ) {
      toast.error(t.slots.fillRequired)
      return
    }

    if (form.endTime <= form.startTime) {
      toast.error(t.slots.invalidTime)
      return
    }

    const fee = Number(form.fee)
    if (!Number.isFinite(fee) || fee <= 0) {
      toast.error(t.slots.invalidFee)
      return
    }

    const collision = slots.some(
      (s) =>
        s.date === form.date &&
        form.startTime < s.endTime &&
        form.endTime > s.startTime
    )
    if (collision) {
      toast.error(t.slots.conflict)
      return
    }

    const newSlot: Slot = {
      id: crypto.randomUUID(),
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      fee,
      mode: form.mode,
    }

    startTransition(async () => {
      setSlots((prev) => [...prev, newSlot])
      setForm(emptyForm)
      setOpen(false)
      toast.success(t.slots.success)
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
          <motion.div
            variants={item}
            className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-4">
              <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-teal-500 to-emerald-500 text-white shadow-lg shadow-teal-500/20">
                <CalendarDays className="size-6" />
              </div>
              <div className="min-w-0">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {t.slots.title}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t.slots.subtitle}
                </p>
              </div>
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger
                render={
                  <Button className="h-11 rounded-xl bg-linear-to-r from-teal-600 to-emerald-600 px-5 font-semibold text-white shadow-md shadow-teal-600/20 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-teal-600/25">
                    <CalendarPlus className="size-4" />
                    {t.slots.addSlot}
                  </Button>
                }
              />
              <DialogContent className="overflow-hidden rounded-2xl border-border/70 bg-popover sm:max-w-lg">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-br from-teal-500/10 to-sky-500/5" />

                <DialogHeader className="relative">
                  <div className="mb-2 grid size-10 place-items-center rounded-xl bg-linear-to-br from-teal-500 to-emerald-500 text-white shadow-md shadow-teal-500/20">
                    <CalendarPlus className="size-5" />
                  </div>
                  <DialogTitle className="text-lg font-semibold">
                    {t.slots.addSlot}
                  </DialogTitle>
                  <DialogDescription>
                    {doctorName
                      ? `${t.slots.doctorPrefix} ${doctorName}`
                      : t.slots.newSlot}
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={onSubmit} className="relative space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="date">{t.slots.date}</Label>
                    <Input
                      id="date"
                      name="date"
                      type="date"
                      value={form.date}
                      onChange={onChange}
                      className="h-11 rounded-xl bg-background/70"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="startTime">{t.slots.startTime}</Label>
                      <Input
                        id="startTime"
                        name="startTime"
                        type="time"
                        value={form.startTime}
                        onChange={onChange}
                        className="h-11 rounded-xl bg-background/70"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="endTime">{t.slots.endTime}</Label>
                      <Input
                        id="endTime"
                        name="endTime"
                        type="time"
                        value={form.endTime}
                        onChange={onChange}
                        className="h-11 rounded-xl bg-background/70"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="fee">{t.slots.fee}</Label>
                    <Input
                      id="fee"
                      name="fee"
                      type="number"
                      min="1"
                      value={form.fee}
                      onChange={onChange}
                      placeholder={t.slots.feePlaceholder}
                      className="h-11 rounded-xl bg-background/70"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="mode">{t.slots.mode}</Label>
                    <select
                      id="mode"
                      name="mode"
                      value={form.mode}
                      onChange={onChange}
                      className="h-11 w-full rounded-xl border border-input bg-background/70 px-3 text-sm text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
                    >
                      <option value="In-Person">{t.slots.modeInPerson}</option>
                      <option value="Online">{t.slots.modeOnline}</option>
                    </select>
                  </div>

                  <DialogFooter className="pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setOpen(false)}
                      className="h-10 rounded-xl"
                    >
                      {t.slots.cancel}
                    </Button>
                    <Button
                      type="submit"
                      disabled={pending}
                      className="h-10 rounded-xl bg-linear-to-r from-teal-600 to-emerald-600 font-semibold text-white shadow-md shadow-teal-600/20 disabled:opacity-60"
                    >
                      {pending ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Clock3 className="size-4" />
                      )}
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
                  <CardTitle className="text-base font-semibold">
                    {t.slots.listTitle}
                  </CardTitle>
                  <CardDescription>{t.slots.listSubtitle}</CardDescription>
                </div>
                <CardAction>
                  <Badge variant="secondary" className="rounded-full px-3">
                    {slots.length} {t.slots.totalSlots}
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-muted/40">
                    <TableRow className="hover:bg-muted/40">
                      <TableHead className="pl-5">{t.slots.date}</TableHead>
                      <TableHead>{t.slots.time}</TableHead>
                      <TableHead>{t.slots.fee}</TableHead>
                      <TableHead className="pr-5">{t.slots.mode}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {slots.length === 0 ? (
                      <TableRow className="hover:bg-transparent">
                        <TableCell colSpan={4} className="p-0">
                          <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35 }}
                            className="flex flex-col items-center justify-center px-6 py-14 text-center"
                          >
                            <div className="grid size-14 place-items-center rounded-2xl border border-dashed border-teal-300 bg-teal-50 text-teal-600 dark:border-teal-800 dark:bg-teal-500/10 dark:text-teal-300">
                              <CalendarDays className="size-6" />
                            </div>
                            <p className="mt-4 text-sm font-semibold text-foreground">
                              {t.slots.noSlotsTitle}
                            </p>
                            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                              {t.slots.noSlotsDescription}
                            </p>
                          </motion.div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      slots.map((slot) => (
                        <motion.tr
                          key={slot.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25 }}
                          className="border-b transition-colors last:border-0 hover:bg-muted/40"
                        >
                          <TableCell className="pl-5 font-medium text-foreground">
                            {slot.date}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            <span className="inline-flex items-center gap-2">
                              <Clock3 className="size-3.5 text-teal-600 dark:text-teal-400" />
                              {slot.startTime} – {slot.endTime}
                            </span>
                          </TableCell>
                          <TableCell className="font-semibold text-foreground tabular-nums">
                            {slot.fee} ৳
                          </TableCell>
                          <TableCell className="pr-5">
                            <Badge
                              variant="secondary"
                              className="gap-1.5 rounded-full px-3"
                            >
                              {slot.mode === "In-Person" ? (
                                <MapPin className="size-3" />
                              ) : (
                                <Video className="size-3" />
                              )}
                              {slot.mode === "In-Person"
                                ? t.slots.modeInPerson
                                : t.slots.modeOnline}
                            </Badge>
                          </TableCell>
                        </motion.tr>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}
