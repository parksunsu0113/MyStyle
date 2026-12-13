/**
 * 한 번에 하나만 실행하는 잠금. 버튼 disabled는 다시 그려진 뒤에야 걸리므로,
 * 빠른 두 번 클릭이 요청 두 개(기록 2건·사용 횟수 2회)를 만들지 않게 즉시 막는다.
 */
export function createSingleFlight() {
  let running = false;
  return {
    /** 실행했으면 true, 이미 진행 중이라 건너뛰었으면 false */
    async run(job: () => Promise<unknown>): Promise<boolean> {
      if (running) return false;
      running = true;
      try {
        await job();
        return true;
      } finally {
        running = false;
      }
    },
  };
}
