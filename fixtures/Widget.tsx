// A React-ish component file — platform branching inside render is forbidden.
// no-platform-branch: Platform.OS branch inside a capitalized render fn.
declare const Platform: { OS: string };

export function Widget() {
  if (Platform.OS === 'ios') {
    return <span>ios</span>;
  }
  return <span>other</span>;
}
