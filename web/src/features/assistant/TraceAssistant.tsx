import { lang, t } from '@/i18n';
import { Pending } from '@/components/Pending';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  PROVIDER_LABELS,
  TASK_LABELS,
  VERDICT_LABELS,
  answeredBy,
  isBusy,
  latest,
  leadsOf,
  stateText,
  textOf,
  verdictOf,
} from '@/lib/assistant';
import { messageFor } from '@/lib/errors';
import { KIND_LABELS } from '@/lib/labels';
import {
  useAnnotations,
  useAsk,
  useAssistant,
  useDeleteAnnotation,
  usePreferences,
  usePrompt,
  useUpdateAnnotation,
} from '@/lib/queries';
import { formatDate } from '@/lib/time';
import type { Annotation, AnnotationTask, AssistantStatus, Entity, EntityKind } from '@/lib/types';
import { SparklesIcon, Trash2Icon } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { Link } from 'wouter';

// What can be asked from a trace's panel (a letter is adapted from its own dialog).
const TASKS = ['triage', 'explain', 'leads'] as const;

const TEXTAREA =
  'w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30';

/** The assistant's part of a trace's panel: ask it, see what is sent, read its answers. Shown
 * once the user chose an assistant, or allowed one connected through MCP (its verdicts show
 * here; it is asked from elsewhere). */
export function TraceAssistant({ profileId, entity }: { profileId: number; entity: Entity }) {
  const status = useAssistant();
  const preferences = usePreferences();
  const on = status.data !== undefined && status.data.provider !== 'none';
  const connected = preferences.data?.mcp_enabled === true;
  const annotations = useAnnotations(entity.id, on || connected);
  const titleId = useId();
  if (!status.data || !(on || connected)) return null;
  const list = annotations.data ?? [];
  const blocked = status.data.remote && !status.data.remote_ok;
  return (
    <section aria-labelledby={titleId} className="grid gap-2" data-testid="trace-assistant">
      <h3 id={titleId} className="flex items-center gap-1.5 text-sm font-semibold">
        <SparklesIcon aria-hidden className="size-4" />
        {t().aiPanel.title}
      </h3>
      {!on ? null : blocked ? (
        <p className="text-sm text-muted-foreground">
          {t().aiPanel.blocked(PROVIDER_LABELS[status.data.provider])}{' '}
          <Link href="/reglages" className="underline underline-offset-2">
            {t().shell.settings}
          </Link>
          .
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {TASKS.map((task) => (
              <AskButton key={task} entity={entity} task={task} busy={isBusy(latest(list, task))} />
            ))}
          </div>
          <SentText entityId={entity.id} status={status.data} />
        </>
      )}
      {annotations.isPending && <Pending label={t().aiPanel.loading} />}
      {TASKS.map((task) => {
        const annotation = latest(list, task);
        if (!annotation || annotation.decision === 'dismissed') return null;
        return <Answer key={task} profileId={profileId} entity={entity} annotation={annotation} />;
      })}
    </section>
  );
}

function AskButton({
  entity,
  task,
  busy,
}: {
  entity: Entity;
  task: AnnotationTask;
  busy: boolean;
}) {
  const ask = useAsk();
  return (
    <Button
      size="sm"
      variant="outline"
      disabled={busy || ask.isPending}
      onClick={() => ask.mutate({ entityId: entity.id, task })}
    >
      {TASK_LABELS[task]}
    </Button>
  );
}

/** The exact text a question sends, read before sending it. */
function SentText({ entityId, status }: { entityId: number; status: AssistantStatus }) {
  const [open, setOpen] = useState(false);
  const prompt = usePrompt(entityId, 'explain', open);
  const where = !status.remote
    ? t().aiPanel.staysHere
    : status.provider === 'claude_code'
      ? t().aiPanel.toAnthropic
      : t().aiPanel.leaves;
  return (
    <details className="text-sm" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="w-fit cursor-pointer text-muted-foreground underline-offset-2 hover:underline">
        {t().aiPanel.see(where)}
      </summary>
      <div className="mt-2 grid gap-1">
        {prompt.isPending && open && <Pending label={t().aiPanel.preparing} />}
        {prompt.data && (
          <>
            <pre
              tabIndex={0}
              aria-label={t().aiPanel.sentText}
              className="max-h-64 overflow-auto rounded-md border bg-muted/40 p-2 text-xs whitespace-pre-wrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              data-testid="assistant-prompt"
            >
              {prompt.data.text}
            </pre>
            <p className="text-xs text-muted-foreground">{t().aiPanel.sameText}</p>
          </>
        )}
      </div>
    </details>
  );
}

function Answer({
  profileId,
  entity,
  annotation,
}: {
  profileId: number;
  entity: Entity;
  annotation: Annotation;
}) {
  const remove = useDeleteAnnotation();
  const ask = useAsk();
  let body: ReactNode;
  if (annotation.state === 'queued' || annotation.state === 'running') {
    body = (
      <p role="status" className="text-muted-foreground">
        {stateText(annotation, PROVIDER_LABELS[annotation.provider])}
      </p>
    );
  } else if (annotation.state === 'failed') {
    body = (
      <>
        <p role="alert">
          {messageFor(annotation.error_code ?? 'llm_failed', annotation.error_params ?? {})}
        </p>
        <div>
          <Button
            size="sm"
            variant="outline"
            disabled={ask.isPending}
            onClick={() => ask.mutate({ entityId: entity.id, task: annotation.task })}
          >
            {t().common.retry}
          </Button>
        </div>
      </>
    );
  } else if (annotation.task === 'triage') {
    body = <TriageBody annotation={annotation} />;
  } else if (annotation.task === 'leads') {
    body = <LeadsBody profileId={profileId} annotation={annotation} />;
  } else {
    body = <ExplainBody annotation={annotation} />;
  }
  return (
    <div
      className="grid gap-1.5 rounded-md border border-dashed p-2 text-sm"
      data-testid={`annotation-${annotation.task}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <Badge variant="secondary">{t().aiPanel.badge}</Badge>
          {TASK_LABELS[annotation.task]} · {answeredBy(annotation)} ·{' '}
          {formatDate(annotation.created_at)}
        </p>
        {annotation.state !== 'queued' && annotation.state !== 'running' && (
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={t().aiPanel.delete}
            disabled={remove.isPending}
            onClick={() => remove.mutate(annotation)}
          >
            <Trash2Icon aria-hidden />
          </Button>
        )}
      </div>
      {body}
    </div>
  );
}

function TriageBody({ annotation }: { annotation: Annotation }) {
  const update = useUpdateAnnotation();
  const verdict = verdictOf(annotation);
  const decide = (decision: 'accepted' | 'dismissed') =>
    update.mutate({ id: annotation.id, decision });
  return (
    <>
      {verdict && (
        <p className="font-medium" data-testid="annotation-verdict">
          {VERDICT_LABELS[verdict]}
        </p>
      )}
      <p>{textOf(annotation, 'reason')}</p>
      {annotation.decision === 'accepted' ? (
        <p className="text-xs text-muted-foreground">{t().aiPanel.applied}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {verdict !== 'unsure' && verdict !== null && (
            <Button size="sm" disabled={update.isPending} onClick={() => decide('accepted')}>
              {verdict === 'me' ? t().aiPanel.applyMe : t().aiPanel.applyNotMe}
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            disabled={update.isPending}
            onClick={() => decide('dismissed')}
          >
            {t().aiPanel.ignore}
          </Button>
        </div>
      )}
    </>
  );
}

function ExplainBody({ annotation }: { annotation: Annotation }) {
  const update = useUpdateAnnotation();
  const [editing, setEditing] = useState(false);
  const [summary, setSummary] = useState('');
  const [risk, setRisk] = useState('');
  const id = useId();
  if (editing) {
    return (
      <form
        className="grid gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          update.mutate(
            { id: annotation.id, output: { summary, risk } },
            { onSuccess: () => setEditing(false) },
          );
        }}
      >
        <div className="grid gap-1">
          <Label htmlFor={`${id}-summary`}>{t().aiPanel.whatItIs}</Label>
          <textarea
            id={`${id}-summary`}
            rows={3}
            maxLength={1000}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className={TEXTAREA}
          />
        </div>
        <div className="grid gap-1">
          <Label htmlFor={`${id}-risk`}>{t().aiPanel.whatItExposes}</Label>
          <textarea
            id={`${id}-risk`}
            rows={3}
            maxLength={1000}
            value={risk}
            onChange={(e) => setRisk(e.target.value)}
            className={TEXTAREA}
          />
        </div>
        <div className="flex gap-2">
          <Button size="sm" type="submit" disabled={update.isPending || !summary.trim()}>
            {t().common.save}
          </Button>
          <Button size="sm" type="button" variant="ghost" onClick={() => setEditing(false)}>
            {t().common.cancel}
          </Button>
        </div>
      </form>
    );
  }
  return (
    <>
      <p>{textOf(annotation, 'summary')}</p>
      <p>{textOf(annotation, 'risk')}</p>
      {annotation.edited && (
        <p className="text-xs text-muted-foreground">{t().aiPanel.editedByYou}</p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setSummary(textOf(annotation, 'summary'));
            setRisk(textOf(annotation, 'risk'));
            setEditing(true);
          }}
        >
          {t().aiPanel.edit}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={update.isPending}
          onClick={() => update.mutate({ id: annotation.id, decision: 'dismissed' })}
        >
          {t().aiPanel.hide}
        </Button>
      </div>
    </>
  );
}

function LeadsBody({ profileId, annotation }: { profileId: number; annotation: Annotation }) {
  const leads = leadsOf(annotation);
  const dropped = Number(annotation.output?.dropped ?? 0);
  return (
    <>
      {leads.length ? (
        <ul className="grid gap-1" data-testid="lead-list">
          {leads.map((lead) => (
            <li key={`${lead.kind}-${lead.value}`}>
              <span className="text-muted-foreground">
                {KIND_LABELS[lead.kind as EntityKind] ?? lead.kind}
              </span>{' '}
              <span className="font-medium break-all">{lead.value}</span>
              {lead.reason ? `${lang() === 'fr' ? ' : ' : ': '}${lead.reason}` : ''}
            </li>
          ))}
        </ul>
      ) : (
        <p>{t().aiPanel.noLead}</p>
      )}
      {dropped > 0 && (
        <p className="text-xs text-muted-foreground">{t().aiPanel.dropped(dropped)}</p>
      )}
      {leads.length > 0 && (
        <Link
          href={`/profils/${profileId}/elements`}
          className="w-fit text-sm underline underline-offset-2"
        >
          {t().aiPanel.addFrom}
        </Link>
      )}
    </>
  );
}
