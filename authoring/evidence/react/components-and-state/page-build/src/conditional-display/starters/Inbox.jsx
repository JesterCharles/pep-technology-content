function Inbox({ unread, hidden }) {
  // TODO: Render nothing at all when hidden.
  return (
    <div>
      {/* TODO: Show no text for 0 unread. */}
      {unread && <p>New messages</p>}
    </div>
  );
}
