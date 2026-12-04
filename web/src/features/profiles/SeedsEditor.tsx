import { t } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { errorMessage } from '@/lib/errors';
import { KIND_LABELS, SEED_EXAMPLES, SEED_KINDS } from '@/lib/labels';
import { useAddSeed, useDeleteSeed, useUpdateSeed } from '@/lib/queries';
import type { Seed, SeedKind } from '@/lib/types';
import { usernameVariants } from '@/lib/usernames';
import { EyeIcon, EyeOffIcon, PlusIcon, ShuffleIcon, Trash2Icon } from 'lucide-react';
import { useState, type FormEvent } from 'react';

/** What identifies the person: the starting points of every scan. */
export function SeedsEditor({ profileId, seeds }: { profileId: number; seeds: Seed[] }) {
  const [kind, setKind] = useState<SeedKind>('name');
  const [value, setValue] = useState('');
  // The username whose variants are offered: the one just added, or the one the user asks about.
  const [variantsOf, setVariantsOf] = useState<number | null>(null);
  const add = useAddSeed(profileId);
  const update = useUpdateSeed(profileId);
  const remove = useDeleteSeed(profileId);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    add.mutate(
      { kind, value },
      {
        onSuccess: (seed) => {
          setValue('');
          if (seed.kind === 'username') setVariantsOf(seed.id);
        },
      },
    );
  };
  const usernames = seeds.filter((seed) => seed.kind === 'username').map((seed) => seed.value);

  return (
    <section aria-labelledby="seeds-title" className="grid gap-3">
      <div>
        <h2 id="seeds-title" className="font-heading text-lg font-semibold">
          {t().seeds.title}
        </h2>
        <p className="text-sm text-muted-foreground">{t().seeds.intro}</p>
      </div>
      <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
        <div className="grid gap-1.5">
          <Label htmlFor="seed-kind">{t().profiles.kind}</Label>
          <Select value={kind} onValueChange={(v) => setKind(v as SeedKind)}>
            <SelectTrigger id="seed-kind" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SEED_KINDS.map((k) => (
                <SelectItem key={k} value={k}>
                  {KIND_LABELS[k]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid min-w-56 flex-1 gap-1.5">
          <Label htmlFor="seed-value">{t().seeds.value}</Label>
          <Input
            id="seed-value"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              add.reset();
            }}
            placeholder={SEED_EXAMPLES[kind]}
            required
            maxLength={500}
            aria-invalid={add.isError}
            aria-describedby={add.isError ? 'seed-error' : undefined}
          />
        </div>
        <Button type="submit" disabled={add.isPending || !value.trim()}>
          <PlusIcon aria-hidden />
          {t().seeds.add}
        </Button>
      </form>
      {add.isError && (
        <p id="seed-error" role="alert" className="text-sm text-red-700 dark:text-red-300">
          {errorMessage(add.error)}
        </p>
      )}
      {seeds.length === 0 ? (
        <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
          {t().seeds.none}
        </p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {seeds.map((seed) => {
            const ignored = seed.status === 'ignore';
            const variants =
              seed.kind === 'username' ? usernameVariants(seed.value, usernames) : [];
            const open = variantsOf === seed.id;
            return (
              <li key={seed.id} className="grid gap-2 px-3 py-2" data-testid="seed">
                <div className="flex items-center gap-3">
                  <span className="w-28 shrink-0 text-xs text-muted-foreground">
                    {KIND_LABELS[seed.kind]}
                  </span>
                  <span
                    className={
                      ignored
                        ? 'min-w-0 flex-1 truncate line-through opacity-60'
                        : 'min-w-0 flex-1 truncate'
                    }
                  >
                    {seed.value}
                  </span>
                  {variants.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-expanded={open}
                      onClick={() => setVariantsOf(open ? null : seed.id)}
                    >
                      <ShuffleIcon aria-hidden />
                      {t().seeds.variants}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-pressed={ignored}
                    onClick={() =>
                      update.mutate({ id: seed.id, status: ignored ? 'watch' : 'ignore' })
                    }
                  >
                    {ignored ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
                    {ignored ? t().seeds.ignored : t().seeds.watched}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t().seeds.remove(seed.value)}
                    onClick={() => remove.mutate(seed.id)}
                  >
                    <Trash2Icon aria-hidden />
                  </Button>
                </div>
                {open && variants.length > 0 && (
                  <div
                    className="flex flex-wrap items-center gap-2 text-sm"
                    data-testid="seed-variants"
                  >
                    <span className="text-muted-foreground">{t().seeds.variantsIntro}</span>
                    {variants.map((variant) => (
                      <Button
                        key={variant}
                        variant="outline"
                        size="sm"
                        aria-label={t().seeds.addVariant(variant)}
                        disabled={add.isPending}
                        onClick={() => add.mutate({ kind: 'username', value: variant })}
                      >
                        <PlusIcon aria-hidden />
                        {variant}
                      </Button>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
