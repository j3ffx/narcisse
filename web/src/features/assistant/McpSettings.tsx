import { t } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { claudeCodeLine, clientConfig } from '@/lib/mcp';
import { useInfo, useMcp, useUpdatePreferences } from '@/lib/queries';
import { CopyIcon } from 'lucide-react';
import { toast } from 'sonner';

/** An assistant the user runs elsewhere, plugged in through MCP: what it may do, where what it
 * reads goes, the box that lets it in (off by default), and how to plug it in. */
export function McpSettings({ enabled }: { enabled: boolean }) {
  const update = useUpdatePreferences();
  const info = useInfo();
  const state = useMcp();
  const say = t().mcp;
  return (
    <section aria-labelledby="mcp-title" className="grid gap-3" data-testid="mcp-settings">
      <div>
        <h2 id="mcp-title" className="font-heading text-lg font-semibold">
          {say.title}
        </h2>
        <p className="text-sm text-muted-foreground">{say.intro}</p>
      </div>
      <div
        role="note"
        className="grid gap-2 rounded-md border border-amber-600/40 bg-amber-500/10 p-3 text-sm"
      >
        <p>{say.where}</p>
        <Label className="flex items-start gap-2 font-normal">
          <Checkbox
            checked={enabled}
            disabled={update.isPending}
            onCheckedChange={(checked) => update.mutate({ mcp_enabled: checked === true })}
          />
          <span>{say.allow}</span>
        </Label>
        {info.data && <p className="text-xs text-muted-foreground">{say.side(info.data.demo)}</p>}
      </div>
      {enabled && state.data && (
        <div className="grid gap-3 text-sm">
          <p>{say.proposals}</p>
          <Snippet label={say.claudeCode} text={claudeCodeLine(state.data.command)} />
          <Snippet label={say.other} text={clientConfig(state.data.command)} />
        </div>
      )}
    </section>
  );
}

function Snippet({ label, text }: { label: string; text: string }) {
  const copy = () =>
    void navigator.clipboard.writeText(text).then(
      () => toast.success(t().mcp.copied),
      () => undefined,
    );
  return (
    <div className="grid gap-1">
      <p>{label}</p>
      <div className="flex items-start gap-2">
        <pre
          tabIndex={0}
          aria-label={label}
          className="min-w-0 flex-1 overflow-auto rounded-md border bg-muted/40 p-2 text-xs whitespace-pre-wrap break-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {text}
        </pre>
        <Button size="sm" variant="outline" onClick={copy}>
          <CopyIcon aria-hidden />
          {t().mcp.copy}
        </Button>
      </div>
    </div>
  );
}
