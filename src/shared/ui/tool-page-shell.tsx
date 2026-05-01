type ToolPageShellProps = {
  title: string;
  description: string;
};

export function ToolPageShell({
  title,
  description,
}: ToolPageShellProps) {
  return (
    <main>
      <h1>{title}</h1>
      <p>{description}</p>
    </main>
  );
}
