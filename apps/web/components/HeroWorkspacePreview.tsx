const CODE_LINES = [
  "function fizzBuzz(n) {",
  "  const hasil = [];",
  "  for (let i = 1; i <= n; i++) {",
  "    if (i % 15 === 0) hasil.push('FizzBuzz');",
  "    else if (i % 3 === 0) hasil.push('Fizz');",
  "    else if (i % 5 === 0) hasil.push('Buzz');",
  "    else hasil.push(String(i));",
  "  }",
  "  return hasil;",
  "}",
];

export function HeroWorkspacePreview() {
  return (
    <figure
      aria-label="Pratinjau antarmuka ruang latihan LogicLab untuk soal FizzBuzz"
      className="ll-reveal overflow-hidden rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] shadow-[0_14px_36px_rgba(23,23,23,0.06)]"
    >
      {/* Workspace header mirroring apps/api */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-2.5 text-[12px]">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="font-mono text-[11.5px] text-[var(--ll-text-secondary)]">
            #02
          </span>
          <span className="truncate font-semibold text-[var(--ll-text)]">
            FizzBuzz
          </span>
          <span className="hidden text-[var(--ll-border)] sm:inline">|</span>
          <span className="hidden text-[var(--ll-text-secondary)] sm:inline">
            Dasar · ~10 mnt
          </span>
        </div>
        <span className="shrink-0 font-mono text-[11px] text-[var(--ll-text-secondary)]">
          Pratinjau workspace
        </span>
      </div>

      {/* Split panel: Left problem statement + Right dark editor & test cases */}
      <div className="grid grid-cols-1 sm:grid-cols-12">
        {/* Problem description panel */}
        <div className="flex flex-col justify-between border-b border-[var(--ll-border)] bg-[var(--ll-surface)] p-4 sm:col-span-5 sm:border-r sm:border-b-0">
          <div>
            <div className="flex items-center gap-4 border-b border-[var(--ll-border)] pb-2 text-[11.5px]">
              <span className="border-b-2 border-[var(--ll-primary)] pb-2 -mb-[9px] font-medium text-[var(--ll-text)]">
                Deskripsi
              </span>
              <span className="text-[var(--ll-text-secondary)]">Riwayat</span>
              <span className="text-[var(--ll-text-secondary)]">Catatan</span>
            </div>

            <div className="mt-3.5 space-y-2.5 text-[12px] leading-[1.55] text-[var(--ll-text-secondary)]">
              <p className="font-mono text-[11px] text-[var(--ll-text)]">
                <span className="rounded-[4px] bg-[var(--ll-muted)] px-1.5 py-0.5">
                  fizzBuzz(n)
                </span>
              </p>
              <p>
                Kembalikan array berisi{" "}
                <code className="font-mono text-[var(--ll-text)]">n</code>{" "}
                string untuk angka{" "}
                <code className="font-mono text-[var(--ll-text)]">1..n</code>:
                kelipatan 3 &amp; 5 menjadi{" "}
                <code className="font-mono text-[var(--ll-text)]">
                  &quot;FizzBuzz&quot;
                </code>
                , kelipatan 3{" "}
                <code className="font-mono text-[var(--ll-text)]">
                  &quot;Fizz&quot;
                </code>
                , kelipatan 5{" "}
                <code className="font-mono text-[var(--ll-text)]">
                  &quot;Buzz&quot;
                </code>
                .
              </p>

              <div className="space-y-1.5 pt-1 font-mono text-[11px]">
                <div className="rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] px-2.5 py-2 text-[var(--ll-text)]">
                  <p className="text-[var(--ll-text-secondary)]">
                    Contoh 1 · n = 5
                  </p>
                  <p className="mt-0.5 truncate">
                    [&quot;1&quot;,&quot;2&quot;,&quot;Fizz&quot;,&quot;4&quot;,&quot;Buzz&quot;]
                  </p>
                </div>
                <div className="rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] px-2.5 py-2 text-[var(--ll-text)]">
                  <p className="text-[var(--ll-text-secondary)]">
                    Contoh 2 · n = 0
                  </p>
                  <p className="mt-0.5">[]</p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 border-t border-[var(--ll-border)] pt-2.5 text-[11px] text-[var(--ll-text-secondary)]">
            Hint bertahap: 0/3 dibuka · 4 kasus tersembunyi di server
          </p>
        </div>

        {/* Dark code editor + test console */}
        <div
          aria-hidden="true"
          className="flex flex-col bg-[var(--ll-editor-canvas)] text-[var(--ll-editor-text)] sm:col-span-7"
        >
          {/* Editor bar */}
          <div className="flex items-center justify-between border-b border-[var(--ll-editor-border)] bg-[var(--ll-editor-surface)] px-3.5 py-2 text-[11.5px]">
            <div className="flex items-center gap-2 font-mono">
              <span className="text-[var(--ll-editor-text)]">solution.js</span>
              <span className="text-[var(--ll-editor-secondary)]">
                · JavaScript
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="rounded-[5px] border border-[var(--ll-editor-border)] px-2.5 py-1 text-[11px] text-[var(--ll-editor-text)]">
                Run code
              </span>
              <span className="rounded-[5px] bg-[var(--ll-editor-text)] px-2.5 py-1 text-[11px] font-medium text-[var(--ll-text)]">
                Submit
              </span>
            </div>
          </div>

          {/* Code lines */}
          <div className="overflow-x-auto px-3.5 py-3.5 font-mono text-[12px] leading-[1.65]">
            {CODE_LINES.map((line, index) => (
              <div key={index} className="flex gap-3 whitespace-pre">
                <span className="w-5 shrink-0 select-none text-right text-[11px] text-[#6d6d68]">
                  {index + 1}
                </span>
                <span className="text-[var(--ll-editor-text)]">{line}</span>
              </div>
            ))}
          </div>

          {/* Bottom test case console (honest ready state — never fabricates execution results) */}
          <div className="mt-auto border-t border-[var(--ll-editor-border)] bg-[var(--ll-editor-surface)] px-3.5 py-3">
            <div className="flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-3 font-medium">
                <span className="text-[var(--ll-editor-text)]">
                  Kasus publik (2)
                </span>
                <span className="text-[var(--ll-editor-secondary)]">
                  Output
                </span>
              </div>
              <span className="font-mono text-[10.5px] text-[var(--ll-editor-secondary)]">
                Siap diuji di workspace
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="rounded-[5px] border border-[var(--ll-editor-border)] bg-[var(--ll-editor-canvas)] px-2.5 py-1.5">
                <p className="text-[10px] text-[var(--ll-editor-secondary)]">
                  Kasus 1 · normal
                </p>
                <p className="mt-0.5 truncate text-[var(--ll-editor-text)]">
                  input: [5]
                </p>
              </div>
              <div className="rounded-[5px] border border-[var(--ll-editor-border)] bg-[var(--ll-editor-canvas)] px-2.5 py-1.5">
                <p className="text-[10px] text-[var(--ll-editor-secondary)]">
                  Kasus 2 · batas
                </p>
                <p className="mt-0.5 truncate text-[var(--ll-editor-text)]">
                  input: [0]
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
