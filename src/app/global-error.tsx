"use client"; // error boundaries must be client components

// Last resort, if even the root layout fails. Replaces the whole page, so it brings its own <html>.
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          display: "flex",
          minHeight: "100dvh",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          padding: 24,
          textAlign: "center",
          color: "#0f1a2e",
        }}
      >
        <p style={{ fontSize: 17, fontWeight: 700 }}>
          Something went wrong loading UTHM One.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            background: "#123b86",
            color: "#fff",
            border: 0,
            borderRadius: 10,
            padding: "12px 24px",
            fontSize: 15,
            fontWeight: 700,
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
