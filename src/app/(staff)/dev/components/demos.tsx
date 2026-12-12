"use client";

// The interactive half of /dev/components. Words arrive as props from the page (content/).
import { ChevronDownIcon, MoreVerticalIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { StatusBadge, type DisplayStatus } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type Words = {
  close: string;
  loading: string;
  submit: string;
  pending: string;
  readPledges: string;
  pledgeTitle: string;
  pledgePoint: string;
  errorSummary: string;
  relationLabel: string;
  choose: string;
  relations: string[];
  statusLabels: Record<DisplayStatus, string>;
  sectionTitles: string[];
};

function Caption({ children }: { children: React.ReactNode }) {
  return <p className="text-xs font-medium text-muted">{children}</p>;
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="flex min-w-0 flex-col gap-3 rounded-lg bg-surface p-4 ring-1 ring-line md:p-6">{children}</div>;
}

export function InteractiveDemos({ words }: { words: Words }) {
  const [saving, setSaving] = useState(false);
  const [notify, setNotify] = useState(true);
  const [showSelected, setShowSelected] = useState(true);

  function save() {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success(words.statusLabels.passed);
    }, 1600);
  }

  return (
    <TooltipProvider>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Panel>
          <Caption>Async button: click to see the loading state, then a success toast. Screen readers hear “{words.pending}” while it loads.</Caption>
          <div>
            <Button loading={saving} loadingLabel={words.pending} onClick={save}>
              {words.submit}
            </Button>
          </div>
        </Panel>

        <Panel>
          <Caption>Toasts: success, error, info</Caption>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" size="sm" onClick={() => toast.success(words.statusLabels.admitted)}>
              success
            </Button>
            <Button variant="outline" size="sm" onClick={() => toast.error(words.errorSummary, { duration: Infinity })}>
              error
            </Button>
            <Button variant="outline" size="sm" onClick={() => toast.info(words.statusLabels.pending)}>
              info
            </Button>
          </div>
        </Panel>

        <Panel>
          <Caption>Dialog: focus trapped, Escape closes, 44×44 close button</Caption>
          <div className="flex flex-wrap gap-3">
            <Dialog>
              <DialogTrigger render={<Button variant="outline" />}>{words.readPledges}</DialogTrigger>
              <DialogContent closeLabel={words.close}>
                <DialogHeader>
                  <DialogTitle>{words.pledgeTitle}</DialogTitle>
                  <DialogDescription>{words.pledgePoint}</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose render={<Button variant="outline" />}>{words.close}</DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog>
              <DialogTrigger render={<Button variant="danger" />}>{words.statusLabels.cancelled}</DialogTrigger>
              <DialogContent closeLabel={words.close}>
                <DialogHeader>
                  <DialogTitle>{words.statusLabels.cancelled}</DialogTitle>
                  <DialogDescription>{words.errorSummary}</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose render={<Button variant="outline" />}>{words.close}</DialogClose>
                  <DialogClose render={<Button variant="danger-filled" />}>{words.statusLabels.cancelled}</DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </Panel>

        <Panel>
          <Caption>Sheet (admin menu on phones and tablets)</Caption>
          <div>
            <Sheet>
              <SheetTrigger render={<Button variant="outline" />}>{words.sectionTitles[0]}</SheetTrigger>
              <SheetContent side="left" closeLabel={words.close}>
                <SheetHeader>
                  <SheetTitle>{words.sectionTitles[0]}</SheetTitle>
                  <SheetDescription>{words.pledgeTitle}</SheetDescription>
                </SheetHeader>
                <ul className="flex flex-col px-2">
                  {words.sectionTitles.map((t) => (
                    <li key={t}>
                      <a
                        href="#interactive"
                        className="flex min-h-11 items-center rounded-md px-3 text-base text-body hover:bg-surface-muted hover:text-heading"
                      >
                        {t}
                      </a>
                    </li>
                  ))}
                </ul>
              </SheetContent>
            </Sheet>
          </div>
        </Panel>

        <Panel>
          <Caption>Dropdown menu: items 44px tall; checkbox item; danger item</Caption>
          <div>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={words.relationLabel} />}>
                <MoreVerticalIcon aria-hidden />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>{words.relationLabel}</DropdownMenuLabel>
                  {words.relations.slice(0, 3).map((r) => (
                    <DropdownMenuItem key={r}>{r}</DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem checked={showSelected} onCheckedChange={setShowSelected}>
                  {words.statusLabels.passed}
                </DropdownMenuCheckboxItem>
                <DropdownMenuItem variant="danger">{words.statusLabels.cancelled}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </Panel>

        <Panel>
          <Caption>Select (admin): 48px trigger; items 44px</Caption>
          <Select items={words.relations.map((r) => ({ value: r, label: r }))}>
            <SelectTrigger className="w-full" aria-label={words.relationLabel}>
              <SelectValue placeholder={words.choose} />
            </SelectTrigger>
            <SelectContent>
              {words.relations.map((r) => (
                <SelectItem key={r} value={r}>
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Panel>

        <Panel>
          <Caption>Tabs (pills): the active one is --color-selected</Caption>
          <Tabs defaultValue="0">
            <TabsList>
              {words.sectionTitles.map((t, i) => (
                <TabsTrigger key={t} value={String(i)}>
                  {t}
                </TabsTrigger>
              ))}
            </TabsList>
            {words.sectionTitles.map((t, i) => (
              <TabsContent key={t} value={String(i)} className="pt-2 text-body">
                {t}
              </TabsContent>
            ))}
          </Tabs>
        </Panel>

        <Panel>
          <Caption>Tooltip (hover or focus) · switch · progress</Caption>
          <div className="flex flex-wrap items-center gap-6">
            <Tooltip>
              <TooltipTrigger render={<Button variant="outline" size="sm" />}>
                {words.statusLabels.exam_scheduled}
                <ChevronDownIcon aria-hidden />
              </TooltipTrigger>
              <TooltipContent>{words.pledgeTitle}</TooltipContent>
            </Tooltip>
            <label className="flex min-h-11 items-center gap-3 text-base text-heading">
              <Switch checked={notify} onCheckedChange={setNotify} />
              {words.statusLabels.passed}
            </label>
            <label className="flex min-h-11 items-center gap-3 text-base text-muted">
              <Switch disabled />
              {words.statusLabels.cancelled}
            </label>
          </div>
          <Progress value={60}>
            <ProgressLabel>{words.pending}</ProgressLabel>
            <ProgressValue />
          </Progress>
          <div className="flex flex-wrap gap-2">
            {(["exam_done", "absent", "failed"] as const).map((s) => (
              <StatusBadge key={s} status={s} label={words.statusLabels[s]} />
            ))}
          </div>
        </Panel>
      </div>
      <Toaster closeLabel={words.close} />
    </TooltipProvider>
  );
}

/**
 * A tab row as a section header shows it (DESIGN.md §7): real buttons in a tablist; the panels
 * belong to the section (the board results in Phase 2A). Here the row alone.
 */
export function YearTabs({ label, tabs }: { label: string; tabs: string[] }) {
  return (
    <Tabs defaultValue="0">
      <TabsList aria-label={label}>
        {tabs.map((t, i) => (
          <TabsTrigger key={t} value={String(i)}>
            {t}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
