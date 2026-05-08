import { cn } from '@/lib/utils';
import { formatTimestamp } from '@/lib/format';
import type { Utterance } from '@/types';

const SPEAKER_COLORS = [
  { bg: 'bg-cyan-500/15 dark:bg-cyan-500/30', text: 'text-cyan-950 dark:text-cyan-50', label: 'text-cyan-600 dark:text-cyan-400' },
  { bg: 'bg-amber-500/15 dark:bg-amber-500/30', text: 'text-amber-950 dark:text-amber-50', label: 'text-amber-600 dark:text-amber-400' },
  { bg: 'bg-emerald-500/15 dark:bg-emerald-500/30', text: 'text-emerald-950 dark:text-emerald-50', label: 'text-emerald-600 dark:text-emerald-400' },
  { bg: 'bg-violet-500/15 dark:bg-violet-500/30', text: 'text-violet-950 dark:text-violet-50', label: 'text-violet-600 dark:text-violet-400' },
  { bg: 'bg-rose-500/15 dark:bg-rose-500/30', text: 'text-rose-950 dark:text-rose-50', label: 'text-rose-600 dark:text-rose-400' },
  { bg: 'bg-blue-500/15 dark:bg-blue-500/30', text: 'text-blue-950 dark:text-blue-50', label: 'text-blue-600 dark:text-blue-400' },
];

interface ConversationBubblesProps {
  utterances: Utterance[];
  speakers: string[];
}

export function ConversationBubbles({ utterances, speakers }: ConversationBubblesProps) {
  const speakerIndex = (speaker: string) => {
    const idx = speakers.indexOf(speaker);
    return idx >= 0 ? idx : 0;
  };

  return (
    <div className="space-y-3">
      {utterances.map((utt, i) => {
        const idx = speakerIndex(utt.speaker);
        const colors = SPEAKER_COLORS[idx % SPEAKER_COLORS.length];
        const isRight = idx % 2 === 1;
        const showLabel = i === 0 || utterances[i - 1].speaker !== utt.speaker;

        return (
          <div key={utt.id} className={cn('flex flex-col', isRight ? 'items-end' : 'items-start')}>
            {showLabel && (
              <span className={cn('mb-1 text-xs font-semibold', colors.label)}>
                {utt.speaker}
              </span>
            )}
            <div
              className={cn(
                'max-w-[80%] rounded-2xl px-4 py-2.5',
                colors.bg,
                colors.text,
                isRight ? 'rounded-tr-md' : 'rounded-tl-md'
              )}
            >
              <p className="text-sm leading-relaxed">{utt.text}</p>
              <p className="mt-1 text-[10px] opacity-60">{formatTimestamp(utt.start)}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
