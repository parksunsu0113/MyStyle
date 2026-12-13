/**
 * "가장 마지막에 시작한 작업"만 결과를 반영하게 하는 번호표.
 * 사진을 바꿔 고르거나 취소했을 때, 늦게 도착한 이전 분석 결과가 화면·저장값을 덮어쓰지 않게 한다.
 */
export function createLatestToken() {
  let current = 0;
  return {
    next(): number {
      current += 1;
      return current;
    },
    cancel(): void {
      current += 1;
    },
    isCurrent(token: number): boolean {
      return token === current;
    },
  };
}
