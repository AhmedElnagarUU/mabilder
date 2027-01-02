// The picture of a switch. The button around it says what it does.
export function SwitchMark({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={`flex h-8 w-14 shrink-0 rounded-full p-1 ${on ? "justify-end bg-accent" : "justify-start bg-white/15"}`}>
      <span className="h-6 w-6 rounded-full bg-white shadow" />
    </span>
  );
}
