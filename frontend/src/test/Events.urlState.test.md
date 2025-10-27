# Events URL State Management Tests

This file documents how we exercise the URL state management logic inside `Events.jsx`.

## Test coverage

### 1. URL parameter synchronisation
- Updates the URL when a city is selected.
- Removes the city parameter when "all cities" is chosen.
- Preserves unrelated URL parameters while the city changes.

### 2. Initial state from the URL
- Hydrates state from the `city` query parameter.
- Hydrates state from the `category` query parameter.
- Reads both parameters together when present.

### 3. Invalid parameter handling
- Normalises an invalid city value back to `all`.
- Normalises an invalid category value back to `all`.
- Handles multiple invalid parameters gracefully.
- Keeps valid parameters intact while clearing invalid ones.

### 4. Clearing filters
- Removes URL parameters when all filters are cleared.
- Removes the specific parameter when a single filter is cleared.

### 5. Browser navigation support
- Responds to back/forward navigation events.
- Keeps URL state and internal state aligned while navigating.

## Test approach

We isolate the behaviour behind a dedicated hook, `useEventsUrlState`, so the tests:

1. **Stay focused** – only the URL state logic is under test.
2. **Run fast** – no need to render the full component tree.
3. **Remain reliable** – avoids router context coupling.
4. **Are maintainable** – the expectations stay concise and readable.

## Requirements coverage

These tests satisfy the task 3.3 acceptance criteria:
- ✅ Syncs URL parameters with the selected city.
- ✅ Builds initial state from URL parameters.
- ✅ Validates and normalises invalid parameters.

## How to run

```bash
npm test -- Events.urlState.test.jsx
```