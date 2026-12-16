// M4: the UI is yours to build. What it needs is in the build brief:
// a question box, the streamed answer with citation links, the sources list
// (sent first, as a `data-sources` part), the declined state, stop, errors,
// and a helpful / not helpful button that posts to /feedback.
//
// useChat from @ai-sdk/react with DefaultChatTransport pointed at
// `${import.meta.env.VITE_API_URL}/ask` reads the stream for you.

export function App() {
  return (
    <main>
      <h1>Docs Assistant</h1>
      <p>Build the interface in Milestone 4.</p>
    </main>
  );
}
