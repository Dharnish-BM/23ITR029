# Stage 1 Design

The priority inbox is implemented as a live, client-side ranked queue inside the React app.

How ranking works:

- Notifications are tagged as `placement`, `result`, or `event`.
- Placement items receive the highest base weight, results are next, and events are lowest.
- Recency adds a bonus so newer unread notifications win ties.
- Each incoming notification is inserted into the unread queue in sorted order, so the top `n` slice is always immediately available.

Why this is efficient:

- New notifications are inserted with incremental ordering instead of re-sorting the whole inbox.
- The visible list only renders the first `n` unread items, which keeps the UI responsive even when the queue grows.
- Marking an item as read removes it from the unread queue and stores it in a small archive panel.

Live updates:

- The app simulates incoming campus notifications every few seconds.
- A manual injection button is included so the live feed can be demonstrated on demand.
- The top `n` value is user-configurable with options such as 5, 10, 15, and 20.

Screenshot workflow:

- Run the React app locally.
- Open the priority inbox view after a few notifications arrive.
- Capture the UI screenshot and save it in the same repository for submission.

This implementation is intentionally self-contained so the Stage 1 requirement can be demonstrated without waiting for backend changes.

