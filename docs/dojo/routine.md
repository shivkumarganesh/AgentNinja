# Routine builder

Tell the Dojo how much time you have and what you are aiming for. It produces a day-by-day plan that fits your minutes, splits long labs across days, reserves about 15% of each day for active recall on what you just read, and schedules a review day every seventh day. Tick items off as you go; ticks earn XP and completing a lab's last part marks the lab done.

<div data-dojo="routine" markdown>
<noscript>The routine builder needs JavaScript.</noscript>
</div>

## How the plan is built

1. **Select units** by goal. The full path takes every chapter, the six labs and the final exam. Interview prep drops the labs. Architect, builder and eval-engineer goals take a focused subset of chapters.
2. **Scale reading time** by level: beginners get 15% more per chapter, advanced readers 30% less and skip the introductory chapters on the full path.
3. **Fill days greedily** up to your minutes minus the recall reserve. A unit that does not fit is split across days.
4. **Add recall** to every day: a quiz on the chapters you read plus your due cards. Day 7, 14, 21… are review days: clear the deck and retry your weakest boss.
5. **Export** to Markdown (checklist) or `.ics` (one calendar event per day at 09:00, local time) and put it where you will see it.

!!! example "Typical outcomes"
    | Time available | Goal | Days |
    |---|---|---|
    | 90 min/day, intermediate | Full path with labs | about 32 |
    | 3 h/day, intermediate | Full path with labs | about 16 |
    | 8 h/day | Full path with labs | 6, the original 48-hour plan |
    | 45 min/day, intermediate | Interview prep | about 30 |
    | 60 min/day, advanced | Architect / design review | about 14 |

Rebuilding the routine replaces the saved one and clears its ticks; XP already earned stays.
