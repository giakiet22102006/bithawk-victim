# Home page assistant

A chat panel in the bottom right corner of the home page. It is frontend only and no AI is connected yet.

| Part | File |
|------|------|
| Widget, panel and history views | `frontend/src/components/chat/` |
| Conversations, streaming, history | `frontend/src/hooks/useChat.ts` |
| Topics, keywords and answers | `frontend/src/constants/chatTopics.ts` |
| Where an answer comes from | `frontend/src/api-requests/chat.requests.ts` |

- A typed question goes to the first topic whose keywords it contains. Anything else gets a reply that says so.
- The true-rate form uses the same maths as the home page and the debt pages (`utils/finance.ts`).
- History is kept in `localStorage`, one list per account plus one for guests, at most 30 conversations. Nothing is sent to a server.

## Connecting an AI

Change `replyRequest` to call `chatRequest` (`POST /api/v1/chat`; the frontend never calls the AI server itself) and turn the text into a `Reply` from `types/chat.ts`. The panel already handles waiting, stopping, errors and retrying.

## The assistant inside the app

`pages/Assistant` uses the same chat pieces with another source of answers, `advisorRequest`: questions about the user's own debts are worked out by `utils/advisor.ts` with the dashboard's maths, anything else falls back to the general script. History is kept per account under `finsight_advisor:<user id>`.

A change to the plan is only ever proposed (a `proposal` block). The extra payment is saved through the existing settings endpoint when the user presses the confirm button, and at no other time.

