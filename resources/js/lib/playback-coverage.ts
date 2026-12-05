export function trackPlaybackCoverage() {
   const intervals: Array<[number, number]> = [];
   let last: { time: number; observedAt: number } | undefined;

   return {
      sample(time: number) {
         if (!Number.isFinite(time)) return;
         const observedAt = performance.now();
         if (last && time > last.time && time - last.time <= (observedAt - last.observedAt) / 500 + 0.5) {
            intervals.push([last.time, time]);
         }
         last = { time, observedAt };
      },
      resetSample() {
         last = undefined;
      },
      played() {
         let played = 0;
         let end = 0;
         for (const [from, to] of intervals.sort((a, b) => a[0] - b[0])) {
            played += Math.max(0, to - Math.max(from, end));
            end = Math.max(end, to);
         }
         return played;
      },
   };
}
