import { t } from '@/i18n';
import { Pending } from '@/components/Pending';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { VERDICT_LABELS, answeredBy, textOf, verdictOf } from '@/lib/assistant';
import { KIND_LABELS } from '@/lib/labels';
import { keys, usePendingVerdicts, useUpdateAnnotation } from '@/lib/queries';
import type { PendingVerdict } from '@/lib/types';
import { useQueryClient } from '@tanstack/react-query';
import { ListChecksIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

/** The verdicts an assistant gave (the built-in one or one connected through MCP) that wait for
 * the user: accepted one by one, or all at once. Shown only while some wait. */
export function PendingVerdicts({ profileId }: { profileId: number }) {
  const [open, setOpen] = useState(false);
  const verdicts = usePendingVerdicts(profileId);
  const update = useUpdateAnnotation();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const list = verdicts.data ?? [];
  if (!list.length && !open) return null;
  const refresh = () => void client.invalidateQueries({ queryKey: keys.verdicts(profileId) });
  const decide = (item: PendingVerdict, decision: 'accepted' | 'dismissed') =>
    update.mutate({ id: item.annotation.id, decision }, { onSettled: refresh });
  const acceptAll = async () => {
    setBusy(true);
    let done = 0;
    try {
      for (const item of list) {
        await update.mutateAsync({ id: item.annotation.id, decision: 'accepted' });
        done += 1;
      }
    } finally {
      setBusy(false);
      refresh();
      if (done) toast.success(t().verdicts.accepted(done));
    }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" data-testid="pending-verdicts">
          <ListChecksIcon aria-hidden />
          {t().verdicts.button(list.length)}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t().verdicts.title}</DialogTitle>
          <DialogDescription>{t().verdicts.intro}</DialogDescription>
        </DialogHeader>
        {verdicts.isPending && <Pending label={t().verdicts.loading} />}
        {verdicts.data && !list.length && <p className="text-sm">{t().verdicts.none}</p>}
        {list.length > 0 && (
          <ul aria-label={t().verdicts.list} className="grid max-h-[60vh] gap-2 overflow-auto">
            {list.map((item) => {
              const verdict = verdictOf(item.annotation);
              return (
                <li key={item.annotation.id} className="grid gap-1 rounded-md border p-2 text-sm">
                  <p>
                    <span className="text-muted-foreground">{KIND_LABELS[item.entity.kind]}</span>{' '}
                    <span className="font-medium break-all">{item.entity.display}</span>
                  </p>
                  {verdict && <p className="font-medium">{VERDICT_LABELS[verdict]}</p>}
                  <p>{textOf(item.annotation, 'reason')}</p>
                  <p className="text-xs text-muted-foreground">{answeredBy(item.annotation)}</p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      disabled={busy || update.isPending}
                      onClick={() => decide(item, 'accepted')}
                    >
                      {t().verdicts.accept}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busy || update.isPending}
                      onClick={() => decide(item, 'dismissed')}
                    >
                      {t().verdicts.ignore}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            {t().common.close}
          </Button>
          <Button disabled={busy || !list.length} onClick={() => void acceptAll()}>
            {t().verdicts.acceptAll(list.length)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
